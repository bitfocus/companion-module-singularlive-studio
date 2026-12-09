export function getActions(compositions, controlnodes, numbers, buttons, checkboxes, timers, selections, colors) {
	const compositionOption = {
		type: 'dropdown',
		label: 'Composition',
		id: 'comp',
		choices: compositions,
		default: compositions?.[0]?.id ?? '',
		allowInvalidValues: true,
		expressionDescription: 'The name or id of a composition',
	}

	const controlNodeOption = (label, choices) => ({
		type: 'dropdown',
		label,
		id: 'controlnode',
		choices,
		default: choices?.[0]?.id ?? '',
		allowInvalidValues: true,
		expressionDescription: 'The composition name or id, then &!&!&, then the control node id',
	})

	// Buttons made before 3.0.0 hold composition names; learning swaps them for the composition id
	const learnComposition = (action) => {
		const id = this.SingularLive?.resolveCompositionId(action.options.comp)
		return id && id !== action.options.comp ? { comp: id } : undefined
	}
	const learnControlNode = (action) => {
		const resolved = this.SingularLive?.resolveControlNode(action.options.controlnode)
		return resolved && resolved !== action.options.controlnode ? { controlnode: resolved } : undefined
	}

	return {
		animateIn: {
			name: 'Animate In',
			options: [compositionOption],
			learn: learnComposition,
			callback: async (action) => {
				await this.callApi(() => this.SingularLive.animateIn(action.options.comp))
			},
		},
		animateOut: {
			name: 'Animate Out',
			options: [compositionOption],
			learn: learnComposition,
			callback: async (action) => {
				await this.callApi(() => this.SingularLive.animateOut(action.options.comp))
			},
		},
		animateToggle: {
			name: 'Animate Toggle',
			options: [compositionOption],
			learn: learnComposition,
			callback: async (action) => {
				await this.callApi(() => this.SingularLive.animateToggle(action.options.comp))
			},
		},
		updateControlNode: {
			name: 'Update Control Node',
			options: [
				controlNodeOption('Control Node', controlnodes),
				{
					type: 'textinput',
					useVariables: true,
					label: 'Value',
					id: 'value',
				},
			],
			learn: learnControlNode,
			callback: async (action) => {
				await this.callApi(() => this.SingularLive.updateControlNode(action.options.controlnode, action.options.value))
			},
		},
		increaseNumberNode: {
			name: 'Increase Number Field',
			options: [
				controlNodeOption('Control Node', numbers),
				{
					type: 'textinput',
					useVariables: true,
					label: 'Increase by',
					id: 'value',
					default: '1',
				},
			],
			learn: learnControlNode,
			callback: async (action) => {
				await this.callApi(() => this.SingularLive.increaseNumber(action.options.controlnode, action.options.value))
			},
		},
		updateButtonNode: {
			name: 'Activate button',
			options: [controlNodeOption('Button', buttons)],
			learn: learnControlNode,
			callback: async (action) => {
				await this.callApi(() => this.SingularLive.updateButtonNode(action.options.controlnode))
			},
		},
		updateCheckboxNode: {
			name: 'Update Checkbox Field',
			options: [
				controlNodeOption('Control Node', checkboxes),
				{
					type: 'checkbox',
					label: 'Value',
					id: 'value',
					default: false,
				},
			],
			learn: learnControlNode,
			callback: async (action) => {
				await this.callApi(() => this.SingularLive.updateCheckboxNode(action.options.controlnode, action.options.value))
			},
		},
		updateTimerNode: {
			name: 'Update Time Control Field',
			options: [
				controlNodeOption('Control Node', timers),
				{
					type: 'dropdown',
					label: 'Action',
					id: 'value',
					choices: [
						{ id: 'start', label: 'Start' },
						{ id: 'play', label: 'Play' },
						{ id: 'pause', label: 'Pause' },
						{ id: 'reset', label: 'Reset' },
					],
					default: 'play',
				},
			],
			learn: learnControlNode,
			callback: async (action) => {
				await this.callApi(() => this.SingularLive.updateTimer(action.options.controlnode, action.options.value))
			},
		},
		updateSelectionNode: {
			name: 'Update Selection Field',
			options: [
				{
					type: 'dropdown',
					label: 'Control Node',
					id: 'controlnode',
					choices: selections,
					default: selections?.[0]?.id ?? '',
					disableAutoExpression: true,
				},
				...selections.map((selection) => ({
					type: 'dropdown',
					label: 'Selection',
					id: selection.id,
					choices: selection.selections ?? [],
					default: selection.selections?.[0]?.id ?? '',
					isVisibleExpression: `$(options:controlnode) == ${JSON.stringify(selection.id)}`,
				})),
			],
			callback: async (action) => {
				await this.callApi(() =>
					this.SingularLive.updateControlNode(action.options.controlnode, action.options[action.options.controlnode]),
				)
			},
		},
		updateColorNode: {
			name: 'Update Color Field',
			options: [
				controlNodeOption('Control Node', colors),
				{
					type: 'colorpicker',
					label: 'Value',
					id: 'value',
					enableAlpha: true,
					returnType: 'string',
					default: 'rgba(255, 255, 255, 1)',
				},
			],
			learn: learnControlNode,
			callback: async (action) => {
				// The picker's rgba() string is one of the colour formats the API accepts as is
				await this.callApi(() => this.SingularLive.updateColorNode(action.options.controlnode, action.options.value))
			},
		},
		takeOutAllOutput: {
			name: 'Take Out All Output',
			options: [],
			callback: async () => {
				await this.callApi(() => this.SingularLive.takeOutAllOutput())
			},
		},
		refreshComposition: {
			name: 'Refresh Composition',
			options: [],
			callback: async () => {
				await this.callApi(() => this.SingularLive.refreshComposition())
			},
		},
	}
}
