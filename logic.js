function visibleJobs(seed, tab, area, saved, drafts) {
  return seed
    .map((_, i) => i)
    .filter((i) =>
      tab === 0
        ? area === 'Todas' || seed[i].zone === area
        : tab === 1
          ? saved.includes(i)
          : !!drafts[i],
    );
}

module.exports = { visibleJobs };
