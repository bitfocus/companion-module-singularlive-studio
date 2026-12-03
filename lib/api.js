const url = 'https://app.singular.live/apiv2/controlapps/'

export const NODE_SEPARATOR = '&!&!&'

export class SingularApiError extends Error {
	constructor(status, message) {
		super(message)
		this.status = status
	}
}

export function parseToken(apiurl) {
	const value = (apiurl ?? '').trim()
	if (!value.includes('/')) return value

	try {
		const segments = new URL(value).pathname.split('/').filter((segment) => segment)
		return segments[segments.length - 1] ?? ''
	} catch {
		const segments = value
			.split(/[?#]/)[0]
			.split('/')
			.filter((segment) => segment)
		return segments[segments.length - 1] ?? ''
	}
}

export default class SingularLive {
	rootCompName = 'Root Composition'

	/** Maps the composition names used as action option values to their subcomposition ids */
	compositionIds = new Map()

	constructor(apiurl) {
		this.token = parseToken(apiurl)
	}

	async request(path, method, body) {
		const options = { method, headers: { 'content-type': 'application/json' } }
		if (body !== undefined) {
			// A literal "\n" typed into a text field is sent as a line break
			options.body = JSON.stringify(body).replace(/\\\\n/g, '\\n')
		}

		const res = await fetch(url + this.token + path, options)
		if (res.ok) {
			const text = await res.text()
			return text ? JSON.parse(text) : undefined
		}

		let message = res.statusText
		try {
			message = (await res.json())?.error?.message ?? message
		} catch {
			// Not a JSON error body
		}

		if (res.status === 429) {
			const burst = parseRateLimitHeader(res.headers.get('x-singular-ratelimit-burst-calls'))
			const resetIn = burst?.reset ? Math.max(0, Math.ceil(burst.reset - Date.now() / 1000)) : undefined
			message = resetIn !== undefined ? `Rate limit exceeded, resets in ${resetIn}s` : 'Rate limit exceeded (HTTP 429)'
		}

		throw new SingularApiError(res.status, message)
	}

	Connect() {
		return this.request('', 'GET')
	}

	getNodes(model) {
		return Object.values(model).map((node) => ({
			id: node.id,
			title: node.title,
			type: node.type,
			...(node.selections && { selections: node.selections }),
		}))
	}

	async getElements() {
		const result = await this.request('/model', 'GET')
		const root = result[0]

		// The root composition's name from /model is not the one shown in the control app, so it gets a fixed label
		const elements = [
			{ id: root.id, name: this.rootCompName, nodes: root.model ? this.getNodes(root.model) : [] },
			...(root.subcompositions ?? []).map((sub) => ({
				id: sub.id,
				name: sub.name,
				nodes: sub.model ? this.getNodes(sub.model) : [],
			})),
		]

		this.compositionIds = new Map()
		for (const element of elements) {
			if (element.name && !this.compositionIds.has(element.name)) this.compositionIds.set(element.name, element.id)
		}

		return elements
	}

	subcompIdentifier(composition) {
		const id = this.compositionIds.get(composition)
		return id ? { subCompositionId: id } : { subCompositionName: composition }
	}

	setState(composition, state) {
		if (!composition) return
		return this.request('/control', 'PATCH', [{ ...this.subcompIdentifier(composition), state }])
	}

	animateIn(composition) {
		return this.setState(composition, 'In')
	}

	animateOut(composition) {
		return this.setState(composition, 'Out')
	}

	animateToggle(composition) {
		return this.setState(composition, 'Toggle')
	}

	updatePayload(controlnode, value) {
		if (!controlnode) return
		const [composition, nodeId] = controlnode.split(NODE_SEPARATOR)
		return this.request('/control', 'PATCH', [{ ...this.subcompIdentifier(composition), payload: { [nodeId]: value } }])
	}

	updateControlNode(controlnode, value) {
		return this.updatePayload(controlnode, value)
	}

	updateButtonNode(controlnode) {
		return this.updatePayload(controlnode, 'execute')
	}

	updateCheckboxNode(controlnode, value) {
		return this.updatePayload(controlnode, value)
	}

	updateColorNode(controlnode, value) {
		return this.updatePayload(controlnode, value)
	}

	updateTimer(controlnode, command) {
		if (!command) return
		return this.updatePayload(controlnode, { command })
	}

	increaseNumber(controlnode, value) {
		return this.updatePayload(controlnode, { command: 'increase', value: String(value) })
	}

	takeOutAllOutput() {
		return this.request('/command', 'POST', { action: 'TakeOutAllOutput' })
	}

	refreshComposition() {
		return this.request('/command', 'POST', { action: 'RefreshComposition' })
	}
}

function parseRateLimitHeader(value) {
	if (!value) return undefined
	try {
		return JSON.parse(value)
	} catch {
		return undefined
	}
}
