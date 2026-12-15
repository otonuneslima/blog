document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("lista-conteudos");
  const select = document.getElementById("filtro-categoria");
  const searchInput = document.getElementById("busca-texto");
  let todosPosts = [];

  // 1. Carrega posts do JSON de forma segura (sem innerHTML)
  if (grid) {
    fetch("data/posts.json")
      .then((res) => {
        if (!res.ok) throw new Error("Falha ao carregar posts");
        return res.json();
      })
      .then((posts) => {
        todosPosts = posts;
        renderizarPosts(todosPosts);
      })
      .catch(() => {
        const msg = document.createElement("p");
        msg.className = "empty-state";
        msg.textContent = "Nenhum artigo publicado ainda.";
        grid.appendChild(msg);
      });
  }

  function renderizarPosts(lista) {
    grid.replaceChildren();

    if (lista.length === 0) {
      const vazio = document.createElement("p");
      vazio.className = "empty-state";
      vazio.textContent = "Nenhum projeto ou guia encontrado com esses filtros.";
      grid.appendChild(vazio);
      return;
    }

    lista.forEach((post) => {
      const article = document.createElement("article");
      article.className = "card";

      const header = document.createElement("div");
      header.className = "card-header";

      const badge = document.createElement("span");
      badge.className = `badge ${post.categoria === "troubleshooting" ? "troubleshooting" : ""}`;
      badge.textContent = post.categoriaLabel;

      const tempo = document.createElement("span");
      tempo.className = "meta";
      tempo.textContent = post.tempoLeitura;

      header.append(badge, tempo);

      const h3 = document.createElement("h3");
      const link = document.createElement("a");
      link.href = post.url;
      link.textContent = post.titulo;
      h3.appendChild(link);

      const resumo = document.createElement("p");
      resumo.textContent = post.resumo;

      const footerMeta = document.createElement("p");
      footerMeta.className = "meta";
      footerMeta.textContent = `Publicado em ${post.dataFormatada}`;

      article.append(header, h3, resumo, footerMeta);
      grid.appendChild(article);
    });
  }

  function aplicarFiltros() {
    const cat = select ? select.value : "todos";
    const termo = searchInput ? searchInput.value.toLowerCase().trim() : "";

    const filtrados = todosPosts.filter((post) => {
      const bateCategoria = cat === "todos" || post.categoria === cat;
      const bateTexto =
        post.titulo.toLowerCase().includes(termo) ||
        post.resumo.toLowerCase().includes(termo);
      return bateCategoria && bateTexto;
    });

    renderizarPosts(filtrados);
  }

  if (select) select.addEventListener("change", aplicarFiltros);
  if (searchInput) searchInput.addEventListener("input", aplicarFiltros);

  // 2. Adiciona botão "Copiar" em blocos <pre> dentro dos artigos
  document.querySelectorAll("pre").forEach((blocoPre) => {
    const wrapper = document.createElement("div");
    wrapper.className = "code-wrapper";
    blocoPre.parentNode.insertBefore(wrapper, blocoPre);
    wrapper.appendChild(blocoPre);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = "Copiar";

    btn.addEventListener("click", () => {
      const codigo = blocoPre.innerText;
      navigator.clipboard.writeText(codigo).then(() => {
        btn.textContent = "Copiado!";
        setTimeout(() => (btn.textContent = "Copiar"), 2000);
      });
    });

    wrapper.appendChild(btn);
  });
});
