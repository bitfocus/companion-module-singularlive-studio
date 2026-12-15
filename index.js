import { InstanceBase } from '@companion-module/base'

import { getActions } from './actions.js'
import api, { NODE_SEPARATOR, SingularApiError } from './lib/api.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class SingularInstance extends InstanceBase {
	constructor(internal) {
		super(internal)
	}

	async init(config) {
		this.config = config
		this.updateStatus('connecting')
		this.initSingularLive(this.config)
	}

	async destroy() {
		this.log('debug', 'Singular module destroyed')
	}

	getConfigFields() {
		return [
			{
				type: 'static-text',
				id: 'info',
				width: 12,
				label: 'Information',
				value:
					'This module requires the App URL, API URL or API Token from the Manage Access settings window in the Control application. Any of the three works.',
			},
			{
				type: 'textinput',
				id: 'apiurl',
				label: 'App URL, API URL or API Token',
				width: 12,
				default: '',
			},
		]
	}

	async configUpdated(config) {
		this.config = config
		this.initSingularLive(this.config)
	}

	async initSingularLive(config) {
		try {
			this.SingularLive = new api(config.apiurl)

			if (!this.SingularLive.token) {
				throw new Error('This module requires an App URL, API URL or API Token. See help for details.')
			}

			try {
				await this.SingularLive.Connect()
			} catch (err) {
				if (err instanceof SingularApiError && err.status === 404) throw new Error('Invalid token', { cause: err })
				throw err
			}

			const compositions = []
			const controlnodes = []
			const numbers = []
			const buttons = []
			const checkboxes = []
			const timers = []
			const selections = []
			const colors = []

			const elements = await this.SingularLive.getElements()
			for (const element of elements) {
				if (!element.name) continue

				compositions.push({ id: element.id, label: element.name })

				// Duplicate titles within a composition get the node id appended, including the first occurrence
				const titles = new Set()
				const duplicateTitles = new Set()
				for (const node of element.nodes) {
					if (titles.has(node.title)) duplicateTitles.add(node.title)
					titles.add(node.title)
				}

				for (const node of element.nodes) {
					const nodeLabel = duplicateTitles.has(node.title) ? `${node.title} (${node.id})` : node.title
					const label = element.name + ' / ' + nodeLabel
					const controlNode = { id: element.id + NODE_SEPARATOR + node.id, label }

					switch (node.type) {
						case 'gradient':
							// No documented payload format for gradients, so they are not offered as text fields
							break
						case 'number':
							controlnodes.push(controlNode)
							numbers.push(controlNode)
							break
						case 'button':
							buttons.push(controlNode)
							break
						case 'timecontrol':
							timers.push(controlNode)
							break
						case 'checkbox':
							checkboxes.push(controlNode)
							break
						case 'color':
							colors.push(controlNode)
							break
						case 'selection':
							// Selection fields are keyed by composition name, as each node's choice is stored under an
							// option named after it, which an upgrade script cannot rename without the composition ids
							selections.push({
								id: element.name + NODE_SEPARATOR + node.id,
								label,
								selections: node.selections?.map((selection) => ({
									id: selection.id,
									label: selection.title,
								})),
							})
							break
						default:
							controlnodes.push(controlNode)
					}
				}
			}

			this.setActionDefinitions(
				getActions.bind(this)(compositions, controlnodes, numbers, buttons, checkboxes, timers, selections, colors),
			)

			this.updateStatus('ok')
		} catch (e) {
			this.log('warn', e.message)
			this.updateStatus('connection_failure', e.message)
		}
	}

	/** Runs an API call from an action, reporting failures in the log and the connection status */
	async callApi(fn) {
		try {
			await fn()
			this.updateStatus('ok')
		} catch (e) {
			this.log('warn', `Singular request failed: ${e.message}`)
			if (e instanceof SingularApiError) {
				this.updateStatus(e.status === 429 ? 'unknown_warning' : 'unknown_error', e.message)
			} else {
				this.updateStatus('connection_failure', e.message)
			}
		}
	}
}
