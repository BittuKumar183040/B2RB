export function history(content) {
  return { content, past: [], future: [], group: null, time: 0 };
}

export function changeHistory(state, action) {
  const { content, past, future } = state;
  if (action.type === "load") return history(action.value);
  if (action.type === "undo") {
    if (!past.length) return state;
    return { content: past.at(-1), past: past.slice(0, -1), future: [content, ...future] };
  }
  if (action.type === "redo") {
    if (!future.length) return state;
    return { content: future[0], past: [...past, content], future: future.slice(1) };
  }
  const group = action.group;
  const typing = group && group === state.group && action.time - state.time < 750;
  return {
    content: action.update(content),
    past: typing ? past : [...past.slice(-49), content],
    future: [],
    time: action.time,
    group,
  };
}
