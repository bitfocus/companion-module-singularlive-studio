const COMPOSITION_ACTIONS = ['animateIn', 'animateOut', 'animateToggle']
const CONTROL_NODE_ACTIONS = [
	'updateControlNode',
	'increaseNumberNode',
	'updateButtonNode',
	'updateCheckboxNode',
	'updateTimerNode',
	'updateColorNode',
]

/**
 * Before 3.0.0 the composition and control node dropdowns stored composition names; they now store composition ids.
 * The ids are not known here, so each stored name becomes an expression giving that name, which the module still
 * resolves, rather than a value missing from the dropdown.
 */
function compositionNamesToExpressions(_context, props) {
	const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }

	for (const action of props.actions) {
		const key = COMPOSITION_ACTIONS.includes(action.actionId)
			? 'comp'
			: CONTROL_NODE_ACTIONS.includes(action.actionId)
				? 'controlnode'
				: undefined
		const option = key && action.options[key]
		if (!option || option.isExpression || typeof option.value !== 'string' || !option.value) continue

		action.options[key] = { isExpression: true, value: JSON.stringify(option.value) }
		result.updatedActions.push(action)
	}

	return result
}

export const UpgradeScripts = [compositionNamesToExpressions]
