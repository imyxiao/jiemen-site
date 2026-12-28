(() => {
  const list = document.querySelector('#issues');
  const earlier = list.querySelector('.earlier');
  const template = document.querySelector('#issue');
  document.querySelector('#count').textContent = '共 ' + JMTopics.all.length + ' 篇';
  for (const [index, t] of JMTopics.all.entries()) {
    const item = template.content.cloneNode(true);
    const get = selector => item.querySelector(selector);
    get('.story').href = JMTopics.url(t.file);
    get('img').src = JMTopics.url(index === 0 ? t.cover : t.thumb || t.cover);
    get('.people').textContent = t.people;
    get('h3').textContent = t.title;
    get('.lead').textContent = t.lead;
    get('.read span').textContent = t.period;
    get('time').dateTime = t.updated;
    get('time').textContent = '更新于 ' + t.updated.replaceAll('-', '.');
    function note(href, label) {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = label;
      link.setAttribute('aria-label', t.people + '，' + label);
      get('.note').append(link);
    }
    if (t.follow) note(JMTopics.url(t.file) + '#' + t.follow, '看新进展');
    if (t.companion) {
      const [id, label] = t.companion;
      note(JMTopics.url(JMTopics.all.find(item => item.id === id).file), label);
    }
    if (index === 0) list.prepend(item);
    else earlier.append(item);
  }
})();
