const url = "http://localhost:3000";
const eventos = [];
let eventoAtual = null;
let publicacaoAtualId = null;

// ── Elementos Globais ──
const containerEventos = document.getElementById("containerEventos");
const formCadEvento    = document.getElementById("formCadEvento");
const detalhesEvento   = document.getElementById("detalhesEvento");
const infoBox          = document.getElementById("infoBox");
const formInscricao    = document.getElementById("formInscricao");
const formUploadImagem = document.getElementById("formUploadImagem");
const galeriaImagens   = document.getElementById("galeriaImagens");
const editPanel        = document.getElementById("editPanel");

// ── Roteamento ──
if (window.location.pathname.includes("index.html") || window.location.pathname === "/") {
    carregarEventos();

    // Botão "Criar Novo Evento" foca o primeiro campo do formulário
    const btnCriarEvento = document.getElementById("btnCriarEvento");
    if (btnCriarEvento) {
        btnCriarEvento.addEventListener("click", function () {
            document.getElementById("nome").focus();
        });
    }
}

if (window.location.pathname.includes("detalhes.html")) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (id) buscarEvento(id);
}

// ── Carregar e listar eventos ──
function carregarEventos() {
    fetch(url + "/eventos/listar")
        .then(res => res.json())
        .then(data => {
            eventos.length = 0;
            eventos.push(...data);
            listarCards();
        })
        .catch(() => alert("Problemas com a conexão da API"));
}

function listarCards() {
    if (!containerEventos) return;
    containerEventos.innerHTML = "";

    if (eventos.length === 0) {
        containerEventos.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🎉</div>
                <h3>Nenhum evento encontrado</h3>
                <p>Use o formulário ao lado para criar seu primeiro evento.</p>
            </div>
        `;
        return;
    }

    eventos.forEach(evento => {
        const card = document.createElement("div");
        card.classList.add("event-card");

        const dateStr = new Date(evento.data_evento).toLocaleDateString("pt-BR", {
            day: "2-digit", month: "short"
        }).replace(".", "");

        card.innerHTML = `
            <div class="card-photo-wrap">
                <div class="card-photo-placeholder">🎉</div>
                <span class="card-tag tag-default">Evento</span>
            </div>
            <div class="card-body">
                <div class="card-meta-row">
                    <h3 class="card-title">${evento.titulo}</h3>
                    <span class="card-date-badge">
                        <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                        ${dateStr}
                    </span>
                </div>
                <p class="card-desc">${evento.descricao.substring(0, 100)}…</p>
                <div class="card-footer">
                    <span class="card-location">
                        <svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                        ${evento.local}
                    </span>
                    <span class="card-link">
                        Ver Detalhes
                        <svg viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                    </span>
                </div>
            </div>
        `;

        card.onclick = () => verDetalhes(evento.id);
        containerEventos.appendChild(card);
    });
}

function verDetalhes(id) {
    window.location.href = `detalhes.html?id=${id}`;
}

// ── Cadastro de Evento ──
if (formCadEvento) {
    formCadEvento.addEventListener("submit", function (e) {
        e.preventDefault();

        const novoEvento = {
            titulo:            document.getElementById("nome").value,
            descricao:         document.getElementById("descricao").value,
            data_evento:       document.getElementById("data").value,
            local:             document.getElementById("local").value,
            capacidade_maxima: parseInt(document.getElementById("capacidade").value)
        };

        fetch(url + "/eventos/cadastrar", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(novoEvento)
        })
        .then(res => res.json())
        .then(eventoResposta => {
            // Criar publicação com os mesmos dados do evento
            const novaPublicacao = {
                nome: novoEvento.titulo,
                descricao: novoEvento.descricao,
                data: novoEvento.data_evento,
                local: novoEvento.local
            };
            
            return fetch(url + "/publicacoes/cadastrar", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(novaPublicacao)
            }).then(res => res.json()).then(pubResposta => {
                publicacaoAtualId = pubResposta.id;
                return eventoResposta;
            });
        })
        .then(() => {
            alert("Evento cadastrado com sucesso!");
            formCadEvento.reset();
            carregarEventos();
        })
        .catch(err => alert("Erro ao cadastrar evento"));
    });
}

// ── Buscar Evento por ID (detalhes.html) ──
function buscarEvento(id) {
    fetch(`${url}/eventos/buscar/${id}`)
        .then(res => res.json())
        .then(evento => {
            eventoAtual = evento;
            preencherDetalhes(evento);
        })
        .catch(() => alert("Erro ao buscar detalhes do evento"));
}

function preencherDetalhes(evento) {
    if (!detalhesEvento) return;

    document.title = `GitParty – ${evento.titulo}`;

    // Buscar a publicação correspondente a este evento
    fetch(`${url}/publicacoes/listar`)
        .then(res => res.json())
        .then(publicacoes => {
            const pub = publicacoes.find(p => p.nome === evento.titulo);
            if (pub) publicacaoAtualId = pub.id;
        })
        .catch(() => {});

    // Hero tag
    const heroTag = document.getElementById("heroTag");
    if (heroTag) heroTag.textContent = "Evento";

    // Título e meta
    detalhesEvento.innerHTML = `
        <h1 class="detail-title">${evento.titulo}</h1>
        <div class="detail-meta">
            <span>
                <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                ${new Date(evento.data_evento).toLocaleDateString("pt-BR", {day:"2-digit", month:"long", year:"numeric"})}
            </span>
            <span>
                <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                ${new Date(evento.data_evento).toLocaleTimeString("pt-BR", {hour:"2-digit", minute:"2-digit"})}
            </span>
        </div>
    `;

    // Sobre
    const sobreSection = document.getElementById("sobreSection");
    const sobreBox     = document.getElementById("sobreBox");
    if (sobreSection && sobreBox) {
        sobreBox.textContent = evento.descricao;
        sobreSection.style.display = "block";
    }

    // Sidebar info
    if (infoBox) {
        infoBox.innerHTML = `
            <h3>Informações</h3>
            <div class="info-item">
                <div class="info-item-label-row">
                    <svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    <span class="info-item-label">Localização</span>
                </div>
                <span class="info-item-value">${evento.local}</span>
            </div>
            <div class="info-item">
                <div class="info-item-label-row">
                    <svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    <span class="info-item-label">Capacidade Máxima</span>
                </div>
                <span class="info-item-value">${evento.capacidade_maxima} participantes</span>
            </div>
            <div class="info-item">
                <div class="info-item-label-row">
                    <svg viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    <span class="info-item-label">Status</span>
                </div>
                <span class="info-item-value status-badge">${evento.status ?? "Ativo"}</span>
            </div>
        `;
    }

    // Preenche formulário de edição
    if (document.getElementById("nomeEdit"))        document.getElementById("nomeEdit").value        = evento.titulo;
    if (document.getElementById("descricaoEdit"))   document.getElementById("descricaoEdit").value   = evento.descricao;
    if (document.getElementById("localEdit"))       document.getElementById("localEdit").value       = evento.local;
    if (document.getElementById("capacidadeEdit"))  document.getElementById("capacidadeEdit").value  = evento.capacidade_maxima;
    if (document.getElementById("dataEdit"))        document.getElementById("dataEdit").value        = evento.data_evento.slice(0, 16);

    setTimeout(() => carregarImagensDoEvento(publicacaoAtualId), 500);
}

// ── Editar Evento ──
function abrirEdicao() {
    if (editPanel) editPanel.classList.remove("oculto");
}

function cancelarEdicao() {
    if (editPanel) editPanel.classList.add("oculto");
}

function salvarEdicao() {
    const eventoEditado = {
        titulo:            document.getElementById("nomeEdit").value,
        descricao:         document.getElementById("descricaoEdit").value,
        local:             document.getElementById("localEdit").value,
        capacidade_maxima: parseInt(document.getElementById("capacidadeEdit").value),
        // enviar em ISO para o backend aceitar DateTime
        data_evento:       new Date(document.getElementById("dataEdit").value).toISOString()
    };

    fetch(`${url}/eventos/atualizar/${eventoAtual.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(eventoEditado)
    })
    .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
    })
    .then(() => {
        alert("Evento atualizado com sucesso!");
        cancelarEdicao();
        buscarEvento(eventoAtual.id);
    })
    .catch(() => alert("Erro ao editar evento"));
}

function excluirEvento() {
    if (!confirm("Deseja excluir este evento?")) return;

    fetch(`${url}/eventos/excluir/${eventoAtual.id}`, { method: "DELETE" })
        .then(res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(() => {
            alert("Evento excluído com sucesso!");
            setTimeout(() => {
                window.location.href = "index.html?t=" + Date.now();
            }, 500);
        })
        .catch(() => alert("Erro ao excluir evento"));
}

// ── Inscrição ──
if (formInscricao) {
    formInscricao.addEventListener("submit", function (e) {
        e.preventDefault();

        const inscricao = {
            usuariosId: parseInt(document.getElementById("usuarioId").value),
            eventosId:  eventoAtual.id
        };

        fetch(url + "/inscricoes/cadastrar", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(inscricao)
        })
        .then(async res => {
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err);
            }
            return res.json();
        })
        .then(() => alert("Inscrição realizada com sucesso!"))
        .catch(err => alert(err.message));
    });
}

// ── Upload de Imagem ──
if (formUploadImagem) {
    formUploadImagem.addEventListener("submit", function (e) {
        e.preventDefault();

        if (!publicacaoAtualId) {
            alert("ID da publicação não encontrado. Recarregue a página.");
            return;
        }

        const fileInput = document.getElementById("arquivoImagem");
        if (fileInput.files.length === 0) return alert("Selecione uma imagem");

        const arquivo = fileInput.files[0];

        // validar tipo compatível com backend (multer aceita image/jpeg)
        if (arquivo.type !== "image/jpeg") {
            return alert("Apenas arquivos JPEG são aceitos. Converta sua imagem para .jpg e tente novamente.");
        }

        const formData = new FormData();
        formData.append("imagem", arquivo);

        fetch(`${url}/imagens/cadastrar/${publicacaoAtualId}`, {
            method: "POST",
            body: formData
        })
        .then(res => res.json())
        .then(() => {
            alert("Imagem enviada!");
            fileInput.value = "";
            carregarImagensDoEvento(publicacaoAtualId);
        })
        .catch(() => alert("Erro ao enviar imagem"));
    });
}

// ── Galeria de Imagens ──
function carregarImagensDoEvento(idPublicacao) {
    if (!idPublicacao) {
        if (galeriaImagens) galeriaImagens.innerHTML = '<p style="color:var(--on-surface-variant);font-size:0.82rem;">Carregando imagens...</p>';
        return;
    }

    fetch(`${url}/imagens/listar`)
        .then(res => res.json())
        .then(imagens => {
            if (!galeriaImagens) return;
            galeriaImagens.innerHTML = ""; 

            const filtradas = imagens.filter(img => img.publicacoesId === idPublicacao);

            if (filtradas.length === 0) {
                galeriaImagens.innerHTML = '<p style="color:var(--on-surface-variant);font-size:0.82rem;margin-top:0.5rem;">Nenhuma imagem ainda.</p>';
                return;
            } 

            filtradas.forEach(img => {
                const imgEl = document.createElement("img");
                imgEl.src = `${url}/imagens/buscar/${img.id}`;
                imgEl.alt = img.nomeOriginal;
                galeriaImagens.appendChild(imgEl);
            });
        })
        .catch(() => {
            if (galeriaImagens) galeriaImagens.innerHTML = '<p style="color:var(--on-surface-variant);font-size:0.82rem;">Erro ao carregar imagens.</p>';
        });
}