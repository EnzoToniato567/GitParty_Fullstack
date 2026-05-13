const url = ""; 
const eventos = [];
let eventoAtual = null;

// Elementos Global
const tituloEvento = document.getElementById("tituloEvento");
const dataEvento = document.getElementById("dataEvento");
const localEvento = document.getElementById("localEvento");
const capacidadeEvento = document.getElementById("capacidadeEvento");
const descricaoEvento = document.getElementById("descricaoEvento");
const bannerContainer = document.getElementById("bannerContainer");

const editTitulo = document.getElementById("editTitulo");
const editDescricao = document.getElementById("editDescricao");
const editData = document.getElementById("editData");
const editLocal = document.getElementById("editLocal");
const editCapacidade = document.getElementById("editCapacidade");
const editStatus = document.getElementById("editStatus");
const formEditar = document.getElementById("formEditar");
const botoesAdmin = document.getElementById("botoesAdmin");

// Inicialização
if (window.location.pathname.includes("detalhes")) {
    carregarDetalhesDaUrl();
} else {
    carregarEventos();
}

function carregarEventos() {
    fetch(url + '/eventos/listar')
        .then(res => res.json())
        .then(data => {
            eventos.length = 0;
            eventos.push(...data);
            listarCards();
        })
        .catch(() => console.error('Erro ao conectar com a API'));
}

function listarCards() {
    const container = document.getElementById('lista-eventos');
    if (!container) return;
    container.innerHTML = '';

    if (eventos.length === 0) {
        container.innerHTML = '<p style="color: var(--texto-vago); padding: 5rem 0;">Aguardando o próximo grande evento...</p>';
        return;
    }

    eventos.forEach(evento => {
        const card = document.createElement('div');
        card.classList.add('card-evento');

        const imgHtml = evento.imagem
            ? `<img src="${evento.imagem}" alt="${evento.titulo}">`
            : `<div style="height:250px; background:var(--bg3); display:flex; align-items:center; justify-content:center; font-size:3rem;">🎵</div>`;

        const dataObj = new Date(evento.data_evento);
        const dataFormatada = dataObj.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
        const horaFormatada = dataObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

        card.innerHTML = `
            <div class="card-img">
                ${imgHtml}
                <span class="tag-categoria">${evento.status}</span>
            </div>
            <div class="card-body">
                <h3>${evento.titulo}</h3>
                <p>${evento.descricao ?? ''}</p>
                <div class="card-footer">
                    <span>📅 ${dataFormatada}, ${horaFormatada}</span>
                    <span style="color: var(--roxo-claro); font-weight: 700;">📍 ${evento.local ?? '—'}</span>
                </div>
            </div>
        `;

        card.onclick = () => window.location.href = `detalhes.html?id=${evento.id}`;
        container.appendChild(card);
    });
}

// Modais Evento
function abrirCadastro() { document.getElementById('modalCadastro').classList.add('ativo'); }
function fecharCadastro() { document.getElementById('modalCadastro').classList.remove('ativo'); }

function salvarEvento() {
    const d = {
        titulo: document.getElementById('titulo').value,
        descricao: document.getElementById('descricao').value,
        data_evento: document.getElementById('dataEvento').value || null,
        capacidade_maxima: parseInt(document.getElementById('capacidade').value) || null,
        local: document.getElementById('local').value || null,
        status: document.getElementById('status').value
    };

    fetch(url + '/eventos/cadastrar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d)
    })
    .then(() => {
        alert('Evento cadastrado com sucesso!');
        fecharCadastro();
        carregarEventos();
    });
}

// Detalhes Page Logic
function carregarDetalhesDaUrl() {
    const id = new URLSearchParams(window.location.search).get('id');
    if (!id) return;

    fetch(url + '/eventos/buscar/' + id)
        .then(res => res.json())
        .then(evento => {
            eventoAtual = evento;
            preencherDetalhes(evento);
        });
}

function preencherDetalhes(evento) {
    tituloEvento.textContent = evento.titulo;
    dataEvento.textContent = evento.data_evento ? new Date(evento.data_evento).toLocaleString('pt-BR') : '—';
    localEvento.textContent = evento.local ?? '—';
    capacidadeEvento.textContent = evento.capacidade_maxima ? evento.capacidade_maxima + ' Pessoas' : '—';
    descricaoEvento.textContent = evento.descricao ?? '—';

    if (evento.imagem && bannerContainer) {
        bannerContainer.innerHTML = `<div class="detalhes-overlay"></div><img class="detalhes-img" src="${evento.imagem}" alt="${evento.titulo}">`;
    }
}

function abrirEdicao() {
    editTitulo.value = eventoAtual.titulo;
    editDescricao.value = eventoAtual.descricao;
    editData.value = eventoAtual.data_evento ? eventoAtual.data_evento.slice(0, 16) : '';
    editLocal.value = eventoAtual.local;
    editCapacidade.value = eventoAtual.capacidade_maxima;
    editStatus.value = eventoAtual.status;
    formEditar.style.display = 'block';
    botoesAdmin.style.display = 'none';
}

function cancelarEdicao() {
    formEditar.style.display = 'none';
    botoesAdmin.style.display = 'flex';
}

function salvarEdicao() {
    const d = {
        titulo: editTitulo.value,
        descricao: editDescricao.value,
        data_evento: editData.value || null,
        local: editLocal.value || null,
        capacidade_maxima: parseInt(editCapacidade.value) || null,
        status: editStatus.value
    };

    fetch(url + '/eventos/atualizar/' + eventoAtual.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d)
    }).then(() => {
        alert('Evento atualizado!');
        location.reload();
    });
}

function excluirEvento() {
    if (confirm('Deseja excluir este evento permanentemente?')) {
        fetch(url + '/eventos/excluir/' + eventoAtual.id, { method: 'DELETE' })
            .then(() => window.location.href = 'index.html');
    }
}

function fazerUpload() {
    const f = document.getElementById('arquivoImagem').files[0];
    if (!f) return alert('Selecione uma imagem');

    const fd = new FormData();
    fd.append('imagem', f);

    fetch(url + '/imagens/cadastrar/' + eventoAtual.id, { method: 'POST', body: fd })
        .then(() => {
            alert('Banner atualizado!');
            location.reload();
        });
}

// Auxiliares Usuário
function abrirCadastroUsuario() { document.getElementById('modalUsuario').classList.add('ativo'); }
function fecharCadastroUsuario() { document.getElementById('modalUsuario').classList.remove('ativo'); }
function salvarUsuario() {
    const d = {
        nome: document.getElementById('userNome').value,
        email: document.getElementById('userEmail').value,
        senha: document.getElementById('userSenha').value
    };
    fetch(url + '/usuarios/cadastrar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d)
    }).then(() => {
        alert('Usuário criado!');
        fecharCadastroUsuario();
    });
}
