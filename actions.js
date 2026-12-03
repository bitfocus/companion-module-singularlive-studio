export function getActions(compositions, controlnodes, numbers, buttons, checkboxes, timers, selections, colors) {
	const compositionOption = {
		type: 'dropdown',
		label: 'Composition',
		id: 'comp',
		choices: compositions,
		default: compositions?.[0]?.id,
	}

	return {
		animateIn: {
			name: 'Animate In',
			options: [compositionOption],
			callback: async (action) => {
				await this.callApi(() => this.SingularLive.animateIn(action.options.comp))
			},
		},
		animateOut: {
			name: 'Animate Out',
			options: [compositionOption],
			callback: async (action) => {
				await this.callApi(() => this.SingularLive.animateOut(action.options.comp))
			},
		},
		animateToggle: {
			name: 'Animate Toggle',
			options: [compositionOption],
			callback: async (action) => {
				await this.callApi(() => this.SingularLive.animateToggle(action.options.comp))
			},
		},
		updateControlNode: {
			name: 'Update Control Node',
			options: [
				{
					type: 'dropdown',
					label: 'Control Node',
					id: 'controlnode',
					choices: controlnodes,
					default: controlnodes?.[0]?.id,
				},
				{
					type: 'textinput',
					useVariables: true,
					label: 'Value',
					id: 'value',
				},
			],
			callback: async (action) => {
				const parsedValue = await this.parseVariablesInString(action.options.value)
				await this.callApi(() => this.SingularLive.updateControlNode(action.options.controlnode, parsedValue))
			},
		},
		increaseNumberNode: {
			name: 'Increase Number Field',
			options: [
				{
					type: 'dropdown',
					label: 'Control Node',
					id: 'controlnode',
					choices: numbers,
					default: numbers?.[0]?.id,
				},
				{
					type: 'textinput',
					useVariables: true,
					label: 'Increase by',
					id: 'value',
					default: '1',
				},
			],
			callback: async (action) => {
				const parsedValue = await this.parseVariablesInString(action.options.value)
				await this.callApi(() => this.SingularLive.increaseNumber(action.options.controlnode, parsedValue))
			},
		},
		updateButtonNode: {
			name: 'Activate button',
			options: [
				{
					type: 'dropdown',
					label: 'Button',
					id: 'controlnode',
					choices: buttons,
					default: buttons?.[0]?.id,
				},
			],
			callback: async (action) => {
				await this.callApi(() => this.SingularLive.updateButtonNode(action.options.controlnode))
			},
		},
		updateCheckboxNode: {
			name: 'Update Checkbox Field',
			options: [
				{
					type: 'dropdown',
					label: 'Control Node',
					id: 'controlnode',
					choices: checkboxes,
					default: checkboxes?.[0]?.id,
				},
				{
					type: 'checkbox',
					label: 'Value',
					id: 'value',
				},
			],
			callback: async (action) => {
				await this.callApi(() => this.SingularLive.updateCheckboxNode(action.options.controlnode, action.options.value))
			},
		},
		updateTimerNode: {
			name: 'Update Time Control Field',
			options: [
				{
					type: 'dropdown',
					label: 'Control Node',
					id: 'controlnode',
					choices: timers,
					default: timers?.[0]?.id,
				},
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
					default: selections?.[0]?.id,
					allowCustom: false,
				},
				...selections.map((selection) => ({
					type: 'dropdown',
					label: 'Selection',
					id: selection.id,
					choices: selection.selections,
					default: selection.selections?.[0]?.id,
					isVisible: new Function('options', `return options.controlnode == '${selection.id}'`),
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
				{
					type: 'dropdown',
					label: 'Control Node',
					id: 'controlnode',
					choices: colors,
					default: colors?.[0]?.id,
				},
				{
					type: 'colorpicker',
					label: 'Value',
					id: 'value',
					enableAlpha: true,
					returnType: 'string',
					default: 'rgba(255, 255, 255, 1)',
				},
			],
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
