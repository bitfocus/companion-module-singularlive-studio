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

	let path
	try {
		path = new URL(value).pathname
	} catch {
		path = value.split(/[?#]/)[0]
	}
	const segments = path.split('/').filter((segment) => segment)

	// The token follows "controlapps", and endpoint URLs such as ".../controlapps/<token>/control" have more after it
	const controlAppsIndex = segments.indexOf('controlapps')
	if (controlAppsIndex !== -1) return segments[controlAppsIndex + 1] ?? ''

	return segments[segments.length - 1] ?? ''
}

export default class SingularLive {
	rootCompName = 'Root Composition'

	/** Maps composition names, which older actions store instead of ids, to their subcomposition ids */
	compositionIds = new Map()
	knownIds = new Set()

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
		this.knownIds = new Set(elements.map((element) => element.id))
		for (const element of elements) {
			if (element.name && !this.compositionIds.has(element.name)) this.compositionIds.set(element.name, element.id)
		}

		return elements
	}

	/** Resolves a composition id, or a composition name, to the id when it is known */
	resolveCompositionId(composition) {
		if (this.knownIds.has(composition)) return composition
		return this.compositionIds.get(composition)
	}

	/** Resolves the composition part of a control node reference (`<composition>&!&!&<node id>`) to its id */
	resolveControlNode(controlnode) {
		if (!controlnode) return undefined
		const [composition, nodeId] = controlnode.split(NODE_SEPARATOR)
		const id = this.resolveCompositionId(composition)
		return id && nodeId ? id + NODE_SEPARATOR + nodeId : undefined
	}

	subcompIdentifier(composition) {
		const id = this.resolveCompositionId(composition)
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
