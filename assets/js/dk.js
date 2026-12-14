(function (janela) {
  'use strict';

  const doc = janela.document;
  if (!doc) return;

  const FOCAVEIS = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const NOME_DA_LOJA = 'Delka Eletrics';
  const FOTOS = janela.DK_FOTOS || {};
  const VIOLETA = '160, 0, 215';
  const VERDE = '11, 242, 14';
  const LAVANDA = '217, 179, 255';

  const ROTULO_DO_TIPO = {
    scooter: 'Scooter elétrica', 'e-bike': 'Bicicleta elétrica', triciclo: 'Triciclo elétrico', patinete: 'Patinete elétrico',
    moto: 'Moto elétrica', quadriciclo: 'Quadriciclo elétrico', infantil: 'Infantil', acessorio: 'Acessório',
  };
  const NOME_DO_GRUPO = {
    todos: 'todos os modelos', scooter: 'as scooters', 'e-bike': 'as bicicletas elétricas', triciclo: 'os triciclos', patinete: 'os patinetes',
    moto: 'as motos', quadriciclo: 'os quadriciclos', infantil: 'a linha infantil', acessorio: 'os acessórios',
  };
  const TAMANHOS_DO_CARD = '(min-width: 70em) 290px, (min-width: 44em) 45vw, 92vw';
  const TAMANHOS_DA_GALERIA = '(min-width: 64em) 600px, 100vw';

  function todos(raiz, seletor) {
    return Array.prototype.slice.call(raiz.querySelectorAll(seletor));
  }

  function elemento(tag, classe, texto) {
    const el = doc.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
  }

  function ponto() {
    const p = elemento('span', 'dk-ponto');
    p.setAttribute('aria-hidden', 'true');
    return p;
  }

  function movimentoReduzido() {
    try {
      return janela.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (_erro) {
      return true;
    }
  }

  function comMouse() {
    try {
      return janela.matchMedia('(hover: hover) and (pointer: fine)').matches;
    } catch (_erro) {
      return false;
    }
  }

  function rolagem() {
    const l = janela.ES_LENIS;
    return l && typeof l.stop === 'function' && typeof l.start === 'function' ? l : null;
  }

  function gsapPronto() {
    const g = janela.gsap;
    return g && typeof g.timeline === 'function' && !movimentoReduzido() ? g : null;
  }

  function aoRolar(funcao) {
    let quadro = 0;
    const tocar = () => {
      quadro = 0;
      funcao();
    };
    janela.addEventListener('scroll', () => {
      if (!quadro) quadro = janela.requestAnimationFrame(tocar);
    }, { passive: true });
    janela.addEventListener('resize', () => {
      if (!quadro) quadro = janela.requestAnimationFrame(tocar);
    });
    funcao();
  }

  function progressoNaTela(el) {
    const r = el.getBoundingClientRect();
    const h = janela.innerHeight || 1;
    return Math.max(0, Math.min(1, (h - r.top) / (h + r.height)));
  }

  function quandoVisivel(el, funcao, margem) {
    if (typeof janela.IntersectionObserver !== 'function') {
      funcao();
      return;
    }
    const obs = new janela.IntersectionObserver((entradas) => {
      if (!entradas.some((e) => e.isIntersecting)) return;
      obs.disconnect();
      funcao();
    }, { rootMargin: margem || '0px 0px -15% 0px' });
    obs.observe(el);
  }

  function idDaFoto(src) {
    const m = String(src || '').match(/assets\/img\/(?:fabricante|vitrine)\/([^/]+)\/(\d+)/);
    return m ? `${m[1]}/${m[2]}` : null;
  }

  function ehCapa(src) {
    const id = idDaFoto(src);
    return Boolean(id && FOTOS[id] && FOTOS[id].t === 'capa');
  }

  function versaoLeve(img, tamanhos) {
    const atual = img.getAttribute('src') || '';
    img.classList.toggle('dk-capa', ehCapa(atual));
    if (!/^assets\/img\/fabricante\//.test(atual)) return;
    const id = idDaFoto(atual);
    if (!id || !FOTOS[id]) return;
    const [modelo, n] = id.split('/');
    const base = `assets/img/vitrine/${modelo}/${n}`;
    const grande = FOTOS[id].g;
    img.setAttribute('srcset', grande ? `${base}-800.webp 800w, ${base}-1600.webp ${grande}w` : `${base}-800.webp 800w`);
    img.setAttribute('sizes', tamanhos);
    img.setAttribute('src', `${base}-800.webp`);
  }

  function usarFotosLeves() {
    todos(doc, '.es-catalogo-card__foto').forEach((img) => versaoLeve(img, TAMANHOS_DO_CARD));
    todos(doc, 'template[data-es-modelo-detalhe]').forEach((molde) => {
      if (molde.content) todos(molde.content, '.es-catalogo-galeria__foto').forEach((img) => versaoLeve(img, TAMANHOS_DA_GALERIA));
    });
  }


  function ligarTopo() {
    const topo = doc.querySelector('[data-dk-topo]');
    if (!topo) return;
    const hero = doc.querySelector('[data-dk-hero]');
    const cena = doc.querySelector('[data-dk-cena]');
    const loja = doc.querySelector('[data-dk-loja]');
    const rodape = doc.querySelector('.dk-rodape');
    const sobre = (el) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.top < topo.offsetHeight && r.bottom > topo.offsetHeight;
    };
    aoRolar(() => {
      const escuro = sobre(hero) || sobre(cena) || sobre(loja) || sobre(rodape);
      topo.classList.toggle('dk-topo--escuro', escuro);
      topo.classList.toggle('dk-topo--rolado', janela.scrollY > 8);
    });

    const links = todos(topo, '.dk-topo__link');
    if (!links.length || typeof janela.IntersectionObserver !== 'function') return;
    const pares = links.map((link) => {
      const url = new URL(link.href, janela.location.href);
      const secao = url.pathname === janela.location.pathname && url.hash ? doc.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
      return { link, secao };
    }).filter((p) => p.secao);
    const observador = new janela.IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        pares.forEach((p) => {
          if (p.secao === entrada.target) p.link.setAttribute('aria-current', 'true');
          else p.link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    pares.forEach((p) => observador.observe(p.secao));
    todos(doc, 'main > section').filter((s) => !pares.some((p) => p.secao === s)).forEach((s) => observador.observe(s));
  }

  function ligarMenu() {
    const topo = doc.querySelector('[data-dk-topo]');
    const botao = topo ? topo.querySelector('.dk-topo__menu') : null;
    const menu = doc.querySelector('[data-dk-menu]');
    if (!botao || !menu) return;
    const rotulo = botao.querySelector('[data-dk-menu-rotulo]');
    menu.hidden = false;
    botao.hidden = false;
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-modal', 'true');
    menu.setAttribute('aria-label', 'Menu');
    let aberto = false;

    const definir = (abrir, devolverFoco) => {
      if (abrir === aberto) return;
      aberto = abrir;
      menu.classList.toggle('is-aberto', abrir);
      botao.setAttribute('aria-expanded', String(abrir));
      if (rotulo) rotulo.textContent = abrir ? 'Fechar' : 'Menu';
      doc.documentElement.classList.toggle('dk-menu-aberto', abrir);
      topo.classList.toggle('dk-topo--escuro', abrir || topo.classList.contains('dk-topo--escuro'));
      todos(doc, 'main, footer, .flutuante').forEach((el) => {
        if (abrir) el.setAttribute('inert', '');
        else el.removeAttribute('inert');
      });
      const l = rolagem();
      if (l) {
        if (abrir) l.stop();
        else l.start();
      }
      if (abrir) {
        const primeiro = menu.querySelector('.dk-menu__item');
        if (primeiro) janela.setTimeout(() => primeiro.focus({ preventScroll: true }), 120);
      } else if (devolverFoco) {
        botao.focus();
      }
    };

    botao.addEventListener('click', () => definir(!aberto, false));
    menu.addEventListener('click', (evento) => {
      const alvo = evento.target;
      if (alvo && typeof alvo.closest === 'function' && alvo.closest('a')) definir(false, false);
    });
    doc.addEventListener('keydown', (evento) => {
      if (!aberto) return;
      if (evento.key === 'Escape') {
        evento.preventDefault();
        definir(false, true);
        return;
      }
      if (evento.key !== 'Tab') return;
      const alvos = [botao].concat(todos(menu, FOCAVEIS));
      const i = alvos.indexOf(doc.activeElement);
      if (i === -1) {
        evento.preventDefault();
        alvos[0].focus();
      } else if (evento.shiftKey && i === 0) {
        evento.preventDefault();
        alvos[alvos.length - 1].focus();
      } else if (!evento.shiftKey && i === alvos.length - 1) {
        evento.preventDefault();
        alvos[0].focus();
      }
    });
    try {
      janela.matchMedia('(min-width: 64em)').addEventListener('change', (mudanca) => {
        if (mudanca.matches) definir(false, false);
      });
    } catch (_erro) {
      return;
    }
  }

  function ligarFlutuante() {
    const botao = doc.querySelector('.dk-flutuante');
    const hero = doc.querySelector('[data-dk-hero]');
    const rodape = doc.querySelector('.dk-rodape');
    if (!botao || typeof janela.IntersectionObserver !== 'function') return;
    const visiveis = new Set();
    const obs = new janela.IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) visiveis.add(e.target);
        else visiveis.delete(e.target);
      });
      botao.classList.toggle('is-recolhido', visiveis.size > 0);
    }, { rootMargin: '0px 0px -30% 0px' });
    if (hero) obs.observe(hero);
    if (rodape) obs.observe(rodape);
  }

  function ligarFaq() {
    const itens = todos(doc, '.dk-faq__item');
    if (!itens.length) return;
    if (!itens.some((i) => i.open)) itens[0].open = true;
    if (movimentoReduzido()) return;
    itens.forEach((item) => {
      const pergunta = item.querySelector('summary');
      const resposta = item.querySelector('.dk-faq__resposta');
      if (!pergunta || !resposta || typeof resposta.animate !== 'function') return;
      let animacao = null;
      pergunta.addEventListener('click', (evento) => {
        evento.preventDefault();
        if (animacao) animacao.cancel();
        if (!item.open) {
          item.open = true;
          const altura = resposta.scrollHeight;
          animacao = resposta.animate([{ height: '0px', opacity: 0 }, { height: `${altura}px`, opacity: 1 }], { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
          animacao.onfinish = () => { animacao = null; };
        } else {
          const altura = resposta.scrollHeight;
          animacao = resposta.animate([{ height: `${altura}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 280, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
          animacao.onfinish = () => {
            item.open = false;
            animacao = null;
          };
        }
      });
    });
  }

  function ligarAncoras() {
    doc.addEventListener('click', (evento) => {
      const link = evento.target && evento.target.closest ? evento.target.closest('a[href]') : null;
      if (!link || evento.defaultPrevented || evento.button !== 0 || evento.metaKey || evento.ctrlKey) return;
      const url = new URL(link.href, janela.location.href);
      if (url.pathname !== janela.location.pathname || !url.hash) return;
      const alvo = doc.getElementById(decodeURIComponent(url.hash.slice(1)));
      const lenis = janela.ES_LENIS;
      if (!alvo || !lenis || typeof lenis.scrollTo !== 'function') return;
      evento.preventDefault();
      lenis.scrollTo(alvo, { duration: 1.2, offset: -12 });
      if (janela.history && typeof janela.history.replaceState === 'function') janela.history.replaceState(janela.history.state, '', url.hash);
      alvo.setAttribute('tabindex', '-1');
      alvo.focus({ preventScroll: true });
    });
  }

  function ligarMapa() {
    const frame = doc.querySelector('[data-dk-mapa]');
    if (!frame) return;
    const busca = (frame.getAttribute('data-dk-mapa-busca') || '').replace(/\s+/g, ' ').trim();
    if (!busca) return;
    const carregar = () => {
      if (frame.getAttribute('src')) return;
      frame.addEventListener('load', () => frame.parentElement.classList.add('is-carregado'), { once: true });
      frame.src = `https://maps.google.com/maps?q=${encodeURIComponent(busca)}&t=m&z=16&output=embed&iwloc=near`;
    };
    quandoVisivel(frame, carregar, '600px');
  }


  const DESTAQUES = [
    { rotulo: 'Velocidade', teste: /^velocidade/i },
    { rotulo: 'Autonomia', teste: /^autonomia/i },
    { rotulo: 'Potência', teste: /^pot[êe]ncia/i },
  ];

  function itensDaFicha(dl) {
    return dl ? todos(dl, '.es-catalogo-especificacoes__item').map((item) => {
      const dt = item.querySelector('dt');
      const dd = item.querySelector('dd');
      return { item, rotulo: dt ? dt.textContent.trim() : '', valor: dd ? dd.textContent.trim() : '' };
    }) : [];
  }

  function partesDoNumero(valor) {
    const partes = String(valor).match(/^([\d.,]+)\s*(.*)$/);
    return partes ? { numero: partes[1], unidade: partes[2] } : null;
  }

  function numerosEmDestaque(itens) {
    const escolhidos = DESTAQUES.map((d) => {
      const achado = itens.find((i) => d.teste.test(i.rotulo));
      return achado ? { rotulo: d.rotulo, valor: achado.valor, item: achado.item } : null;
    }).filter(Boolean);
    if (!escolhidos.length) return null;
    const dl = elemento('dl', 'es-catalogo-especificacoes dk-numeros');
    escolhidos.forEach((e) => {
      const celula = elemento('div', 'es-catalogo-especificacoes__item');
      const dd = elemento('dd');
      const partes = partesDoNumero(e.valor);
      if (partes) {
        dd.appendChild(doc.createTextNode(partes.numero));
        if (partes.unidade) dd.appendChild(elemento('span', '', partes.unidade));
      } else {
        dd.textContent = e.valor;
      }
      celula.appendChild(elemento('dt', '', e.rotulo));
      celula.appendChild(dd);
      dl.appendChild(celula);
    });
    return { dl, usados: escolhidos.map((e) => e.item) };
  }

  function moldeDo(id) {
    return id ? doc.querySelector(`template[data-es-modelo-detalhe="${id}"]`) : null;
  }

  function tipoDo(id) {
    const card = id ? doc.querySelector(`.es-catalogo-card[data-es-modelo="${id}"]`) : null;
    return card ? card.getAttribute('data-tipo') : null;
  }

  function coresDo(id) {
    const molde = moldeDo(id);
    return molde && molde.content ? todos(molde.content, '[data-es-cor]').map((b) => b.getAttribute('data-es-cor')).filter(Boolean) : [];
  }

  function rotularPreco(preco) {
    const condicao = preco.querySelector('.es-catalogo-preco__condicao');
    const aVista = preco.querySelector('.es-catalogo-preco__a-vista');
    if (condicao && aVista && !preco.querySelector('.dk-preco__rotulo')) {
      condicao.classList.add('dk-oculto');
      condicao.textContent = 'preço';
      aVista.parentNode.insertBefore(elemento('span', 'dk-preco__rotulo', 'Preço'), aVista);
    }
  }

  function precoConsulte() {
    const consulte = elemento('div', 'es-catalogo-preco');
    consulte.appendChild(elemento('span', 'dk-preco__rotulo', 'Preço'));
    consulte.appendChild(elemento('span', 'dk-preco__consulte', 'Consulte a loja'));
    return consulte;
  }

  function ligarVitrineVazia() {
    const aviso = doc.querySelector('[data-dk-vitrine-vazia]');
    if (aviso) aviso.hidden = doc.querySelectorAll('.es-catalogo-card').length > 0;
  }

  function ligarCards() {
    const tilt = comMouse() && !movimentoReduzido();
    todos(doc, '.es-catalogo-card[data-es-modelo]').forEach((card) => {
      if (card.classList.contains('dk-card')) return;
      const id = card.getAttribute('data-es-modelo');
      const tipo = card.getAttribute('data-tipo');
      const molde = moldeDo(id);
      const ficha = molde && molde.content ? molde.content.querySelector('.es-catalogo-especificacoes') : null;
      const foto = card.querySelector('.es-catalogo-card__foto');
      const nome = card.querySelector('.es-catalogo-card__nome');
      const selos = todos(card, '.es-catalogo-selo');
      const especificacoes = card.querySelector('.es-catalogo-especificacoes');
      const preco = card.querySelector('.es-catalogo-preco');
      const comprar = card.querySelector('.es-catalogo-card__comprar');
      const detalhes = card.querySelector('.es-catalogo-card__detalhes');

      const caixa = elemento('div', 'dk-card__caixa');
      const midia = elemento('div', 'dk-card__midia');
      const corpo = elemento('div', 'dk-card__corpo');
      const cabeca = elemento('div', 'dk-card__cabeca');
      const orbita = elemento('span', 'dk-card__orbita');
      orbita.setAttribute('aria-hidden', 'true');
      midia.appendChild(orbita);
      if (foto) midia.appendChild(foto);

      if (ROTULO_DO_TIPO[tipo]) cabeca.appendChild(elemento('p', 'dk-card__tipo', ROTULO_DO_TIPO[tipo]));
      if (nome) cabeca.appendChild(nome);
      const cores = coresDo(id);
      if (cores.length) cabeca.appendChild(elemento('p', 'dk-card__cores', `${cores.length > 1 ? 'Cores' : 'Cor'}: ${cores.join(' · ')}`));
      selos.forEach((s) => cabeca.appendChild(s));
      corpo.appendChild(cabeca);

      const destaque = numerosEmDestaque(itensDaFicha(ficha));
      if (destaque) corpo.appendChild(destaque.dl);
      else if (especificacoes) corpo.appendChild(especificacoes);
      if (destaque && especificacoes) especificacoes.remove();

      if (preco) {
        rotularPreco(preco);
        corpo.appendChild(preco);
      } else {
        corpo.appendChild(precoConsulte());
      }

      const acoes = elemento('div', 'dk-card__acoes');
      if (comprar) acoes.appendChild(comprar);
      if (detalhes) {
        detalhes.textContent = '+ Detalhes';
        acoes.appendChild(detalhes);
      }
      corpo.appendChild(acoes);

      caixa.appendChild(midia);
      caixa.appendChild(corpo);
      card.textContent = '';
      card.appendChild(caixa);
      card.classList.add('dk-card');
      if (card.classList.contains('es-catalogo-card--destaque')) card.classList.add('dk-card--destaque');

      const abrir = card.querySelector('[data-es-abrir]');
      if (abrir) midia.addEventListener('click', () => abrir.click());

      if (tilt) {
        card.addEventListener('pointermove', (evento) => {
          const r = card.getBoundingClientRect();
          const nx = (evento.clientX - r.left) / r.width - 0.5;
          const ny = (evento.clientY - r.top) / r.height - 0.5;
          caixa.style.setProperty('--ry', `${(nx * 7).toFixed(2)}deg`);
          caixa.style.setProperty('--rx', `${(ny * -6).toFixed(2)}deg`);
        });
        card.addEventListener('pointerleave', () => {
          caixa.style.removeProperty('--ry');
          caixa.style.removeProperty('--rx');
        });
      }
    });
  }

  function ligarFiltro() {
    const vitrine = doc.querySelector('[data-es-catalogo]');
    const filtro = vitrine ? vitrine.querySelector('[data-es-filtro]') : null;
    const nota = doc.querySelector('[data-dk-vitrine-nota]');
    const lista = vitrine ? vitrine.querySelector('[data-es-lista]') : null;
    const mostrar = (tipo) => {
      if (!nota) return;
      nota.textContent = tipo === 'todos'
        ? 'Bicicletas, patinetes, scooters, motos e mais. Toque na foto para ver a ficha completa.'
        : `Mostrando ${NOME_DO_GRUPO[tipo] || 'os modelos'}. Toque na foto para ver a ficha completa.`;
    };
    mostrar('todos');
    if (nota && lista) lista.parentNode.insertBefore(nota, lista);
    if (!filtro || !lista) return;

    const indicador = elemento('span', 'dk-filtro__indicador');
    indicador.setAttribute('aria-hidden', 'true');
    filtro.insertBefore(indicador, filtro.firstChild);
    filtro.classList.add('tem-indicador');
    const mover = () => {
      const ativo = filtro.querySelector('[aria-pressed="true"]');
      if (!ativo) return;
      indicador.style.width = `${ativo.offsetWidth}px`;
      indicador.style.transform = `translateX(${ativo.offsetLeft}px)`;
      if (filtro.scrollWidth > filtro.clientWidth + 2) {
        const esquerda = ativo.offsetLeft - (filtro.clientWidth - ativo.offsetWidth) / 2;
        filtro.scrollTo({ left: Math.max(0, esquerda), behavior: movimentoReduzido() ? 'auto' : 'smooth' });
      }
    };
    janela.requestAnimationFrame(mover);
    janela.addEventListener('resize', mover);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(mover);

    const animar = !movimentoReduzido();
    let antes = null;
    const voltarAoTopoDaLista = () => {
      const topo = doc.querySelector('[data-dk-topo]');
      const folga = (topo ? topo.offsetHeight : 64) + filtro.offsetHeight + 24;
      const alvo = Math.max(0, lista.getBoundingClientRect().top + janela.scrollY - folga);
      if (janela.scrollY <= alvo + 8) return;
      const lenis = janela.ES_LENIS;
      if (lenis && typeof lenis.scrollTo === 'function') lenis.scrollTo(alvo, { duration: animar ? 0.9 : 0, immediate: !animar });
      else janela.scrollTo({ top: alvo, behavior: animar ? 'smooth' : 'auto' });
    };
    filtro.addEventListener('click', (evento) => {
      const botao = evento.target && evento.target.closest ? evento.target.closest('[data-es-filtro-tipo]') : null;
      if (!botao || !animar) return;
      antes = new Map(todos(lista, '.es-catalogo-card').filter((c) => !c.hidden).map((c) => [c, c.getBoundingClientRect()]));
    }, true);
    filtro.addEventListener('click', (evento) => {
      const botao = evento.target && evento.target.closest ? evento.target.closest('[data-es-filtro-tipo]') : null;
      if (!botao) return;
      mostrar(botao.getAttribute('data-es-filtro-tipo'));
      janela.requestAnimationFrame(mover);
      voltarAoTopoDaLista();
      if (!antes) return;
      const posicoes = antes;
      antes = null;
      todos(lista, '.es-catalogo-card').filter((c) => !c.hidden).forEach((card, i) => {
        const caixa = card.firstElementChild;
        if (!caixa || typeof caixa.animate !== 'function') return;
        const depois = card.getBoundingClientRect();
        const antiga = posicoes.get(card);
        if (antiga) {
          const dx = antiga.left - depois.left;
          const dy = antiga.top - depois.top;
          if (dx || dy) caixa.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
        } else {
          caixa.animate([{ opacity: 0, translate: '0 28px', scale: '0.96' }, { opacity: 1, translate: '0 0', scale: '1' }], { duration: 560, delay: Math.min(i, 8) * 40, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' });
        }
      });
    });
  }


  const ORDEM_DA_FICHA = ['Motor', 'Bateria', 'Tempo de recarga', 'Amortecedor', 'Freios', 'Rodas', 'Carga máxima', 'Peso suportado', 'Peso'];
  const LINHA_DA_FICHA = /^([^:]{2,40}):\s+(.+)$/;
  const AVISO_DA_FICHA = 'Ficha do site da loja, confirmada no atendimento. A autonomia é a máxima e muda com o peso, as subidas e o nível de condução. A classe legal de cada modelo é confirmada antes da compra. Imagens ilustrativas.';

  function subtituloAntes(el) {
    const anterior = el ? el.previousElementSibling : null;
    return anterior && anterior.classList.contains('es-catalogo-modal__subtitulo') ? anterior : null;
  }

  function organizarFicha(ficha, barra) {
    const conteudo = barra ? barra.parentNode : null;
    if (!conteudo) return null;
    const lista = conteudo.querySelector('.es-catalogo-lista-tecnica');
    const tituloLista = subtituloAntes(lista);
    const linhas = [];
    let chamada = null;
    if (ficha) {
      todos(ficha, '.es-catalogo-especificacoes__item').forEach((item) => {
        const dt = item.querySelector('dt');
        const dd = item.querySelector('dd');
        if (dt && dd) linhas.push([dt.textContent.trim(), dd.textContent.trim()]);
      });
      const tituloFicha = subtituloAntes(ficha);
      if (tituloFicha) tituloFicha.remove();
      ficha.remove();
    }
    if (lista) {
      todos(lista, 'li').forEach((li) => {
        const m = LINHA_DA_FICHA.exec(li.textContent.trim());
        if (!m) return;
        if (m[1] === 'Chamada') chamada = m[2];
        else linhas.push([m[1], m[2]]);
        li.remove();
      });
      if (!lista.children.length) {
        if (tituloLista) tituloLista.remove();
        lista.remove();
      } else if (tituloLista) {
        tituloLista.textContent = 'Itens de série';
      }
    }
    const posicao = (rotulo) => {
      const i = ORDEM_DA_FICHA.indexOf(rotulo);
      return i < 0 ? ORDEM_DA_FICHA.length : i;
    };
    const ordenadas = linhas.map((l, i) => [l, i]).sort((a, b) => posicao(a[0][0]) - posicao(b[0][0]) || a[1] - b[1]).map((x) => x[0]);
    const depois = (tituloLista && tituloLista.isConnected) ? tituloLista : barra;
    if (ordenadas.length) {
      const dl = elemento('dl', 'es-catalogo-especificacoes dk-ficha');
      ordenadas.forEach(([rotulo, valor]) => {
        const item = elemento('div', 'es-catalogo-especificacoes__item');
        item.appendChild(elemento('dt', '', rotulo));
        item.appendChild(elemento('dd', '', valor));
        dl.appendChild(item);
      });
      conteudo.insertBefore(elemento('h3', 'es-catalogo-modal__subtitulo', 'Ficha técnica'), depois);
      conteudo.insertBefore(dl, depois);
      conteudo.insertBefore(elemento('p', 'dk-modal__aviso-ficha', AVISO_DA_FICHA), barra);
    }
    return chamada;
  }

  function montarGaleria(lado) {
    const contador = elemento('p', 'dk-modal__contador');
    contador.setAttribute('aria-hidden', 'true');
    const anterior = elemento('button', 'dk-modal__seta dk-modal__seta--anterior');
    anterior.type = 'button';
    anterior.setAttribute('aria-label', 'Foto anterior');
    const proxima = elemento('button', 'dk-modal__seta dk-modal__seta--proxima');
    proxima.type = 'button';
    proxima.setAttribute('aria-label', 'Próxima foto');
    const miniaturas = elemento('div', 'dk-modal__miniaturas');
    miniaturas.setAttribute('role', 'group');
    miniaturas.setAttribute('aria-label', 'Fotos do modelo');
    const aviso = elemento('p', 'dk-modal__aviso-cor');
    aviso.hidden = true;
    lado.appendChild(contador);
    lado.appendChild(anterior);
    lado.appendChild(proxima);
    lado.appendChild(miniaturas);
    lado.appendChild(aviso);

    const modal = lado.closest('[data-es-catalogo-modal]');
    const porCor = todos(lado, '[data-es-galeria]').filter((g) => g.getAttribute('data-es-galeria') !== '');
    const corMarcada = () => {
      const b = modal ? modal.querySelector('[data-es-cor][aria-pressed="true"]') : null;
      return b ? b.getAttribute('data-es-cor') : '';
    };
    const avisarCorSemFoto = () => {
      const cor = corMarcada();
      const semFoto = Boolean(cor) && porCor.length > 0 && !porCor.some((g) => g.getAttribute('data-es-galeria') === cor);
      aviso.textContent = semFoto ? `Ainda sem foto da cor ${cor}: a imagem mostra outra cor.` : '';
      aviso.hidden = !semFoto;
    };
    const visivel = () => lado.querySelector('[data-es-galeria]:not([hidden])') || lado.querySelector('[data-es-galeria]');
    const fotos = () => {
      const g = visivel();
      return g ? todos(g, '.es-catalogo-galeria__foto') : [];
    };
    const indice = () => {
      const g = visivel();
      return g && g.clientWidth ? Math.round(g.scrollLeft / g.clientWidth) : 0;
    };
    const ir = (i) => {
      const g = visivel();
      const lista = fotos();
      if (!g || !lista.length) return;
      const alvo = Math.max(0, Math.min(lista.length - 1, i));
      g.scrollTo({ left: alvo * g.clientWidth, behavior: movimentoReduzido() ? 'auto' : 'smooth' });
    };
    const atualizar = () => {
      const lista = fotos();
      const i = indice();
      contador.textContent = `${i + 1} / ${lista.length}`;
      contador.hidden = lista.length < 2;
      miniaturas.hidden = lista.length < 2;
      anterior.hidden = lista.length < 2 || !comMouse();
      proxima.hidden = lista.length < 2 || !comMouse();
      anterior.disabled = i <= 0;
      proxima.disabled = i >= lista.length - 1;
      todos(miniaturas, '.dk-modal__mini').forEach((m, j) => m.setAttribute('aria-current', j === i ? 'true' : 'false'));
    };
    const refazer = () => {
      miniaturas.textContent = '';
      fotos().forEach((foto, j) => {
        const mini = elemento('button', 'dk-modal__mini');
        mini.type = 'button';
        mini.setAttribute('aria-label', `Foto ${j + 1}`);
        const img = elemento('img');
        img.src = foto.getAttribute('src');
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        mini.appendChild(img);
        mini.addEventListener('click', () => ir(j));
        miniaturas.appendChild(mini);
      });
      const g = visivel();
      if (g) g.scrollLeft = 0;
      avisarCorSemFoto();
      atualizar();
    };
    anterior.addEventListener('click', () => ir(indice() - 1));
    proxima.addEventListener('click', () => ir(indice() + 1));
    todos(lado, '[data-es-galeria]').forEach((g) => {
      g.addEventListener('scroll', () => janela.requestAnimationFrame(atualizar), { passive: true });
    });
    refazer();
    return refazer;
  }

  function ligarModal() {
    const modal = doc.querySelector('[data-es-catalogo-modal]');
    const conteudo = modal ? modal.querySelector('[data-es-catalogo-conteudo]') : null;
    const caixa = modal ? modal.querySelector('[role="dialog"]') : null;
    if (!conteudo || !caixa) return;
    modal.classList.add('dk-modal');
    caixa.setAttribute('data-lenis-prevent', '');
    let refazerGaleria = null;
    let rotuloCor = null;

    const nomeDaCor = () => {
      const marcada = conteudo.querySelector('[data-es-cor][aria-pressed="true"]');
      return marcada ? marcada.getAttribute('data-es-cor') : '';
    };

    const montarNavegacao = (lado, id) => {
      const ids = todos(doc, '.es-catalogo-card[data-es-modelo]').filter((c) => !c.hidden).map((c) => c.getAttribute('data-es-modelo'));
      const i = ids.indexOf(id);
      if (i < 0 || ids.length < 2) return;
      const nav = elemento('div', 'dk-modal__navegacao');
      const botao = (classe, rotulo, alvo) => {
        const b = elemento('button', `dk-modal__nav ${classe}`);
        b.type = 'button';
        b.setAttribute('aria-label', rotulo);
        b.addEventListener('click', () => {
          const abrir = doc.querySelector(`[data-es-abrir="${alvo}"]`);
          if (abrir) abrir.click();
        });
        return b;
      };
      nav.appendChild(botao('dk-modal__nav--anterior', 'Modelo anterior', ids[(i - 1 + ids.length) % ids.length]));
      nav.appendChild(elemento('span', 'dk-modal__nav-texto', 'Outros modelos'));
      nav.appendChild(botao('dk-modal__nav--proximo', 'Próximo modelo', ids[(i + 1) % ids.length]));
      lado.appendChild(nav);
    };

    const montar = () => {
      if (!conteudo.firstElementChild || conteudo.querySelector('.dk-modal__painel')) return;
      const galerias = conteudo.querySelector('.es-catalogo-galerias');
      const titulo = conteudo.querySelector('.es-catalogo-modal__titulo');
      const cores = conteudo.querySelector('.es-catalogo-cores');
      const barra = conteudo.querySelector('.es-catalogo-modal__barra');
      const comprar = barra ? barra.querySelector('a[data-es-link][data-modelo]') : null;
      const id = comprar ? comprar.getAttribute('data-modelo') : null;

      let lado = null;
      if (galerias) {
        lado = elemento('div', 'dk-modal__galeria');
        conteudo.insertBefore(lado, galerias);
        lado.appendChild(galerias);
        todos(galerias, '.es-catalogo-galeria__foto').forEach((img) => img.classList.toggle('dk-capa', ehCapa(img.getAttribute('src'))));
      }

      const painel = elemento('div', 'dk-modal__painel');
      const topo = elemento('div', 'dk-modal__topo');
      const corpo = elemento('div', 'dk-modal__corpo');
      const base = elemento('div', 'dk-modal__base');
      corpo.setAttribute('data-lenis-prevent', '');
      painel.setAttribute('data-lenis-prevent', '');
      const tipo = ROTULO_DO_TIPO[tipoDo(id)];
      const eyebrow = elemento('p', 'dk-modal__eyebrow');
      eyebrow.appendChild(ponto());
      eyebrow.appendChild(doc.createTextNode(tipo ? `${NOME_DA_LOJA} · ${tipo}` : NOME_DA_LOJA));
      topo.appendChild(eyebrow);
      if (titulo) topo.appendChild(titulo);

      const ficha = conteudo.querySelector('.es-catalogo-especificacoes');
      const destaque = numerosEmDestaque(itensDaFicha(ficha));
      if (destaque) {
        topo.appendChild(destaque.dl);
        destaque.usados.forEach((item) => item.remove());
      }
      const chamada = organizarFicha(ficha, barra);
      if (chamada) topo.insertBefore(elemento('p', 'dk-modal__chamada', chamada), destaque ? destaque.dl : null);

      Array.prototype.slice.call(conteudo.children).forEach((filho) => {
        if (filho === lado || filho === barra || filho === cores) return;
        corpo.appendChild(filho);
      });

      rotuloCor = null;
      if (cores) {
        todos(cores, '.es-catalogo-cor').forEach((b) => {
          const amostra = b.querySelector('.es-catalogo-cor__amostra');
          if (amostra) amostra.style.background = amostra.getAttribute('data-es-amostra') || '';
          else b.classList.add('dk-cor--texto');
        });
        const linha = elemento('div', 'dk-modal__cores');
        const rotulo = elemento('p', 'dk-modal__cor', 'Cor: ');
        rotuloCor = elemento('strong', '', nomeDaCor());
        rotulo.appendChild(rotuloCor);
        linha.appendChild(rotulo);
        linha.appendChild(cores);
        base.appendChild(linha);
      }
      if (barra) {
        const preco = barra.querySelector('.es-catalogo-preco');
        if (preco) rotularPreco(preco);
        else barra.insertBefore(precoConsulte(), barra.firstChild);
        base.appendChild(barra);
      }
      base.appendChild(elemento('p', 'dk-modal__nota', 'A mensagem já sai com o modelo e a cor, para o WhatsApp de vendas da Delka.'));

      painel.appendChild(topo);
      painel.appendChild(corpo);
      painel.appendChild(base);
      conteudo.appendChild(painel);
      refazerGaleria = lado ? montarGaleria(lado) : null;
      if (lado) montarNavegacao(lado, id);
      const marcada = conteudo.querySelector('[data-es-cor][aria-pressed="true"]');
      const temFoto = (nome) => Boolean(nome) && Boolean(conteudo.querySelector(`[data-es-galeria="${nome.replace(/"/g, '')}"]`));
      if (marcada && !temFoto(marcada.getAttribute('data-es-cor'))) {
        const comFoto = todos(conteudo, '[data-es-cor]').find((b) => temFoto(b.getAttribute('data-es-cor')));
        if (comFoto) comFoto.click();
      }
    };

    const lightbox = elemento('div', 'dk-lightbox');
    lightbox.hidden = true;
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Foto ampliada');
    const fotoGrande = elemento('img', 'dk-lightbox__foto');
    fotoGrande.alt = '';
    const fecharFoto = elemento('button', 'dk-lightbox__fechar');
    fecharFoto.type = 'button';
    fecharFoto.setAttribute('aria-label', 'Fechar a foto ampliada');
    fecharFoto.textContent = '×';
    lightbox.appendChild(fotoGrande);
    lightbox.appendChild(fecharFoto);
    caixa.appendChild(lightbox);
    let voltarPara = null;
    const fecharLightbox = () => {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      fotoGrande.removeAttribute('src');
      if (voltarPara) voltarPara.focus();
      voltarPara = null;
    };
    fecharFoto.addEventListener('click', fecharLightbox);
    lightbox.addEventListener('click', (evento) => {
      if (evento.target === lightbox) fecharLightbox();
    });
    janela.addEventListener('keydown', (evento) => {
      if (lightbox.hidden || evento.key !== 'Escape') return;
      evento.preventDefault();
      evento.stopPropagation();
      fecharLightbox();
    }, true);
    conteudo.addEventListener('click', (evento) => {
      const foto = evento.target && evento.target.closest ? evento.target.closest('.es-catalogo-galeria__foto') : null;
      if (!foto) return;
      voltarPara = foto.closest('.dk-modal__galeria');
      fotoGrande.src = foto.currentSrc || foto.getAttribute('src');
      fotoGrande.alt = foto.alt || '';
      lightbox.hidden = false;
      fecharFoto.focus();
    });

    if (typeof janela.MutationObserver === 'function') {
      new janela.MutationObserver(montar).observe(conteudo, { childList: true });
    }
    modal.addEventListener('click', (evento) => {
      const alvo = evento.target;
      if (!alvo || typeof alvo.closest !== 'function' || !alvo.closest('[data-es-cor]')) return;
      if (rotuloCor) rotuloCor.textContent = nomeDaCor();
      if (refazerGaleria) refazerGaleria();
    });
  }


  function orbitas(canvas, opcoes) {
    const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    if (!ctx) return null;
    const o = Object.assign({ cx: 0.72, cy: 0.46, raios: [0.16, 0.27, 0.4, 0.56], inclinacao: 0.38, eletrons: 3, linha: 'rgba(255,255,255,0.13)', velocidade: 1 }, opcoes || {});
    const estado = { mx: 0, my: 0, zoom: 1, ativo: true, voltas: 0, aoVoltar: null, w: 0, h: 0 };
    const dpr = Math.min(janela.devicePixelRatio || 1, 2);
    const medir = () => {
      const r = canvas.getBoundingClientRect();
      estado.w = Math.max(1, r.width);
      estado.h = Math.max(1, r.height);
      canvas.width = Math.round(estado.w * dpr);
      canvas.height = Math.round(estado.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    medir();
    janela.addEventListener('resize', medir);

    const eletrons = [];
    for (let i = 0; i < o.eletrons; i++) {
      eletrons.push({ anel: (i % (o.raios.length - 1)) + 1, angulo: (i / o.eletrons) * Math.PI * 2, vel: (0.0045 + i * 0.0012) * (i % 2 ? -1 : 1), rastro: [] });
    }
    const reduzido = movimentoReduzido();
    let t = 0;
    let anterior = 0;
    let ultimoAngulo = eletrons.length ? eletrons[0].angulo : 0;

    const desenhar = () => {
      const { w, h } = estado;
      ctx.clearRect(0, 0, w, h);
      const base = Math.min(w, h * 1.4);
      const cx = w * o.cx + estado.mx * 30;
      const cy = h * o.cy + estado.my * 22;
      const incl = o.inclinacao + estado.my * 0.08;
      const giro = t * 0.00012 * o.velocidade + estado.mx * 0.25;
      const ponto = (anel, ang) => {
        const r = o.raios[anel] * base * estado.zoom;
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r * incl;
        return [cx + x * Math.cos(giro) - y * Math.sin(giro), cy + x * Math.sin(giro) + y * Math.cos(giro)];
      };
      o.raios.forEach((raio, i) => {
        const r = raio * base * estado.zoom;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(giro);
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * incl, 0, 0, Math.PI * 2);
        ctx.strokeStyle = i === 0 ? `rgba(${LAVANDA}, 0.22)` : o.linha;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      });
      eletrons.forEach((e, i) => {
        const [x, y] = ponto(e.anel, e.angulo);
        e.rastro.push([x, y]);
        if (e.rastro.length > 26) e.rastro.shift();
        for (let k = 1; k < e.rastro.length; k++) {
          const a = k / e.rastro.length;
          ctx.beginPath();
          ctx.moveTo(e.rastro[k - 1][0], e.rastro[k - 1][1]);
          ctx.lineTo(e.rastro[k][0], e.rastro[k][1]);
          ctx.strokeStyle = i === 0 ? `rgba(${VERDE}, ${a * 0.8})` : `rgba(${LAVANDA}, ${a * 0.5})`;
          ctx.lineWidth = 2.2 * a;
          ctx.stroke();
        }
        const brilho = ctx.createRadialGradient(x, y, 0, x, y, i === 0 ? 18 : 12);
        brilho.addColorStop(0, i === 0 ? `rgba(${VERDE}, 0.9)` : `rgba(${LAVANDA}, 0.8)`);
        brilho.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = brilho;
        ctx.beginPath();
        ctx.arc(x, y, i === 0 ? 18 : 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = i === 0 ? `rgb(${VERDE})` : '#fff';
        ctx.beginPath();
        ctx.arc(x, y, i === 0 ? 4 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      });
      const nucleo = ctx.createRadialGradient(cx, cy, 0, cx, cy, o.raios[0] * base * estado.zoom * 1.4);
      nucleo.addColorStop(0, `rgba(${VIOLETA}, 0.25)`);
      nucleo.addColorStop(1, `rgba(${VIOLETA}, 0)`);
      ctx.fillStyle = nucleo;
      ctx.fillRect(0, 0, w, h);
    };

    const tocar = (agora) => {
      const dt = anterior ? Math.min(48, agora - anterior) : 16;
      anterior = agora;
      if (estado.ativo) {
        t += dt;
        eletrons.forEach((e) => { e.angulo += e.vel * dt * 0.06 * o.velocidade; });
        if (eletrons.length) {
          const a = eletrons[0].angulo;
          if (Math.floor(a / (Math.PI * 2)) !== Math.floor(ultimoAngulo / (Math.PI * 2))) {
            estado.voltas += 1;
            if (typeof estado.aoVoltar === 'function') estado.aoVoltar(estado.voltas);
          }
          ultimoAngulo = a;
        }
        desenhar();
      }
      janela.requestAnimationFrame(tocar);
    };

    if (reduzido) {
      desenhar();
      return estado;
    }
    if (typeof janela.IntersectionObserver === 'function') {
      new janela.IntersectionObserver((entradas) => {
        estado.ativo = entradas.some((e) => e.isIntersecting);
      }).observe(canvas);
    }
    janela.requestAnimationFrame(tocar);
    return estado;
  }


  function ligarHeroVideo() {
    const hero = doc.querySelector('[data-dk-hero]');
    const fundo = hero ? hero.querySelector('.dk-hero__fundo') : null;
    let pedido = '';
    try {
      pedido = new URLSearchParams(janela.location.search).get('hero') || '';
    } catch (_erro) {
      pedido = '';
    }
    if (!fundo || pedido === 'orbitas') return;
    const estreito = janela.matchMedia('(max-width: 700px)').matches;
    const video = doc.createElement('video');
    video.className = 'dk-hero__video';
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('preload', 'none');
    video.setAttribute('aria-hidden', 'true');
    video.setAttribute('poster', estreito ? 'assets/img/hero/capa-540x960.webp' : 'assets/img/hero/capa-1280.webp');
    video.src = estreito ? 'assets/video/hero-540x960.mp4' : 'assets/video/hero-1280.mp4';
    const tinta = elemento('span', 'dk-hero__tinta');
    tinta.setAttribute('aria-hidden', 'true');
    fundo.insertBefore(tinta, fundo.firstChild);
    fundo.insertBefore(video, fundo.firstChild);
    hero.classList.add('dk-hero--video');

    const botao = elemento('button', 'dk-hero__pausa');
    botao.type = 'button';
    const rotulo = elemento('span', 'dk-oculto');
    botao.appendChild(rotulo);
    hero.appendChild(botao);
    const marcar = () => {
      const tocando = !video.paused;
      botao.classList.toggle('is-pausado', !tocando);
      rotulo.textContent = tocando ? 'Pausar o vídeo' : 'Tocar o vídeo';
    };
    botao.addEventListener('click', () => {
      if (video.paused) {
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => marcar());
      } else {
        video.pause();
      }
    });
    video.addEventListener('play', marcar);
    video.addEventListener('pause', marcar);
    marcar();
    if (movimentoReduzido()) return;
    const tocar = () => {
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => marcar());
    };
    tocar();
    if (typeof janela.IntersectionObserver === 'function') {
      new janela.IntersectionObserver((entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          if (video.paused && !botao.hasAttribute('data-dk-parado')) tocar();
        } else if (!video.paused) {
          video.pause();
        }
      }).observe(hero);
    }
    botao.addEventListener('click', () => {
      if (video.paused) botao.setAttribute('data-dk-parado', '');
      else botao.removeAttribute('data-dk-parado');
    });
  }

  function ligarHeroOrbitas() {
    const hero = doc.querySelector('[data-dk-hero]');
    const canvas = hero ? hero.querySelector('[data-dk-orbitas]') : null;
    if (!canvas) return null;
    const estreito = janela.innerWidth < 701;
    const estado = orbitas(canvas, estreito ? { cx: 0.86, cy: 0.14, raios: [0.16, 0.3, 0.46, 0.64], inclinacao: 0.42, eletrons: 3 } : {});
    if (!estado) return null;
    const nucleo = hero.querySelector('[data-dk-nucleo]');
    const acende = hero.querySelector('[data-dk-acende]');
    estado.aoVoltar = () => {
      if (nucleo) {
        nucleo.classList.remove('is-pulso');
        void nucleo.offsetWidth;
        nucleo.classList.add('is-pulso');
      }
      if (acende) {
        acende.classList.add('is-aceso');
        janela.setTimeout(() => acende.classList.remove('is-aceso'), 1400);
      }
    };
    if (comMouse() && !movimentoReduzido()) {
      hero.addEventListener('pointermove', (evento) => {
        const r = hero.getBoundingClientRect();
        estado.mx += (((evento.clientX - r.left) / r.width - 0.5) - estado.mx) * 0.25;
        estado.my += (((evento.clientY - r.top) / r.height - 0.5) - estado.my) * 0.25;
      });
    }
    return estado;
  }

  function ligarHero(gsap, estado) {
    const hero = doc.querySelector('[data-dk-hero]');
    if (!hero) return;
    const palavras = todos(hero, '.dk-palavra');
    const blocos = todos(hero, '[data-dk-hero-bloco]');
    const nucleo = hero.querySelector('[data-dk-nucleo]');
    const prova = hero.querySelector('[data-dk-prova]');
    const conteudo = hero.querySelector('.dk-hero__conteudo');
    hero.classList.add('is-intro');
    const linha = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => hero.classList.remove('is-intro') });
    if (nucleo) linha.fromTo(nucleo, { scale: 0.4, rotation: -40, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 1.6, ease: 'back.out(1.4)' }, 0);
    if (palavras.length) linha.fromTo(palavras, { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.07 }, 0.15);
    if (blocos.length) linha.fromTo(blocos, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.6);
    if (prova) linha.fromTo(prova, { yPercent: 100 }, { yPercent: 0, duration: 1.1, ease: 'power4.out' }, 0.85);
    if (estado) linha.add(() => { if (typeof estado.aoVoltar === 'function') estado.aoVoltar(0); }, 1.2);
    if (!janela.ScrollTrigger) return;
    const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
    if (conteudo) gsap.fromTo(conteudo, { y: 0, opacity: 1 }, { y: 60, opacity: 0.15, ease: 'none', scrollTrigger: st });
    if (nucleo) gsap.fromTo(nucleo, { rotation: 0, scale: 1 }, { rotation: 90, scale: 1.5, ease: 'none', scrollTrigger: Object.assign({}, st) });
    if (estado) {
      janela.ScrollTrigger.create(Object.assign({}, st, {
        onUpdate: (self) => { estado.zoom = 1 + self.progress * 0.9; },
      }));
    }
  }

  function ligarProva() {
    const prova = doc.querySelector('[data-dk-prova]');
    if (!prova || movimentoReduzido()) return;
    const aneis = todos(prova, '.dk-prova__icone');
    aneis.forEach((a) => a.style.setProperty('--dk-anel', '164'));
    quandoVisivel(prova, () => {
      aneis.forEach((a, i) => janela.setTimeout(() => a.style.setProperty('--dk-anel', '0'), 300 + i * 160));
    }, '0px');
  }

  function ligarCena() {
    const cena = doc.querySelector('[data-dk-cena]');
    if (!cena || movimentoReduzido()) return;
    const palco = cena.querySelector('.dk-cena__palco');
    const orbitasSvg = cena.querySelector('.dk-cena__orbitas');
    const palavras = todos(cena, '[data-dk-cena-palavra]');
    const marcos = [0.12, 0.34, 0.56];
    aoRolar(() => {
      const r = cena.getBoundingClientRect();
      const total = Math.max(1, r.height - janela.innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / total));
      const abre = Math.min(1, p / 0.62);
      const raio = 14 + (Math.pow(abre, 1.6) * 140);
      palco.style.setProperty('--dk-raio', `${raio}vmax`);
      palco.style.setProperty('--dk-zoom', String(1.25 - abre * 0.25));
      if (orbitasSvg) {
        orbitasSvg.style.setProperty('--dk-giro', `${p * 220}deg`);
        orbitasSvg.style.setProperty('--dk-escala', String(1 + abre * 0.8));
        orbitasSvg.style.setProperty('--dk-orbitas', String(Math.max(0, 1 - abre * 1.1)));
      }
      palavras.forEach((w, i) => w.classList.toggle('is-ativa', p >= marcos[i]));
      cena.style.setProperty('--dk-lead', String(Math.max(0, Math.min(1, (p - 0.66) / 0.14))));
    });
  }

  function ligarContadores() {
    const caixa = doc.querySelector('[data-dk-limites]');
    if (!caixa || movimentoReduzido()) return;
    const numeros = todos(caixa, '[data-dk-contar]');
    const fmt = (n, milhar) => (milhar ? Math.round(n).toLocaleString('pt-BR') : String(Math.round(n)));
    numeros.forEach((b) => { b.textContent = '0'; });
    quandoVisivel(caixa, () => {
      numeros.forEach((b) => {
        const fim = Number(b.getAttribute('data-dk-contar'));
        const milhar = b.hasAttribute('data-dk-milhar');
        const inicio = janela.performance.now();
        const dur = 1600;
        const passo = (agora) => {
          const k = Math.min(1, (agora - inicio) / dur);
          const e = 1 - Math.pow(1 - k, 4);
          b.textContent = fmt(fim * e, milhar);
          if (k < 1) janela.requestAnimationFrame(passo);
        };
        janela.requestAnimationFrame(passo);
      });
    });
  }

  function ligarParede() {
    const parede = doc.querySelector('[data-dk-parede]');
    if (!parede || movimentoReduzido()) return;
    const partes = todos(parede, 'span');
    aoRolar(() => {
      const p = progressoNaTela(parede);
      partes.forEach((s, i) => {
        const local = Math.max(0, Math.min(1, (p - 0.2 - i * 0.12) / 0.3));
        s.style.setProperty('--dk-luz', `${100 - local * 100}%`);
      });
    });
  }

  function ligarProfundidade() {
    const fotos = todos(doc, '[data-dk-profundidade]');
    if (!fotos.length || movimentoReduzido()) return;
    const secao = doc.querySelector('[data-dk-loja]');
    if (!secao) return;
    aoRolar(() => {
      const p = progressoNaTela(secao) - 0.5;
      fotos.forEach((f) => {
        const k = Number(f.getAttribute('data-dk-profundidade')) || 0.1;
        f.style.transform = `translate3d(0, ${(p * k * -400).toFixed(1)}px, 0)`;
      });
    });
  }

  function ligarCtaOrbitas() {
    const canvas = doc.querySelector('[data-dk-cta-orbitas]');
    if (!canvas) return;
    orbitas(canvas, { cx: 0.88, cy: 0.62, raios: [0.12, 0.24, 0.38, 0.54], inclinacao: 0.5, eletrons: 2, linha: 'rgba(255,255,255,0.2)', velocidade: 0.8 });
  }

  function ligarMagneticos() {
    if (!comMouse() || movimentoReduzido()) return;
    todos(doc, '[data-dk-magnetico]').forEach((el) => {
      el.addEventListener('pointermove', (evento) => {
        const r = el.getBoundingClientRect();
        const x = (evento.clientX - r.left - r.width / 2) * 0.25;
        const y = (evento.clientY - r.top - r.height / 2) * 0.35;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  function ligarCursor() {
    if (!comMouse() || movimentoReduzido()) return;
    const cursor = elemento('div', 'dk-cursor');
    cursor.setAttribute('aria-hidden', 'true');
    doc.body.appendChild(cursor);
    let x = -100;
    let y = -100;
    let cx = x;
    let cy = y;
    const ESCUROS = '.dk-hero, .dk-cena, .dk-loja, .dk-rodape, .dk-cta, .dk-menu, .dk-limite';
    doc.addEventListener('pointermove', (evento) => {
      x = evento.clientX;
      y = evento.clientY;
      cursor.classList.add('is-visivel');
      const alvo = evento.target && evento.target.closest ? evento.target : null;
      cursor.classList.toggle('is-grande', Boolean(alvo && alvo.closest('a, button, summary, .dk-card__midia')));
      cursor.classList.toggle('is-claro', Boolean(alvo && alvo.closest(ESCUROS)));
    });
    doc.addEventListener('pointerleave', () => cursor.classList.remove('is-visivel'));
    const tocar = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      janela.requestAnimationFrame(tocar);
    };
    janela.requestAnimationFrame(tocar);
  }

  function iniciar() {
    ligarTopo();
    ligarMenu();
    ligarFlutuante();
    ligarMapa();
    ligarVitrineVazia();
    ligarAncoras();
    usarFotosLeves();
    ligarFiltro();
    ligarCards();
    ligarModal();
    ligarFaq();
    ligarHeroVideo();
    const estado = ligarHeroOrbitas();
    ligarProva();
    ligarCena();
    ligarContadores();
    ligarParede();
    ligarProfundidade();
    ligarCtaOrbitas();
    ligarMagneticos();
    ligarCursor();
    const gsap = gsapPronto();
    if (!gsap) return;
    try {
      if (janela.ScrollTrigger) gsap.registerPlugin(janela.ScrollTrigger);
      ligarHero(gsap, estado);
    } catch (_erro) {
      gsap.set('.dk-palavra, [data-dk-hero-bloco], [data-dk-nucleo], [data-dk-prova], .dk-hero__conteudo', { clearProps: 'all' });
    }
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})(window);
