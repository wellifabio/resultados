
const uri = './dados/dados.json';
var dados = {};
var aluno = [];
var feedbacks = [];
var autoavaliacoes = [
    { "componente": "LOP", "link": "https://forms.gle/X44Sc9qjqkUbWw6p9" },
    { "componente": "AIOT", "link": "https://forms.gle/d23rUZuFhcv7gBEG8" },
    { "componente": "SOP", "link": "https://forms.gle/bZK4vMn1FAwCk8ej8" },
    { "componente": "LER", "link": "https://forms.gle/6h1czZEmWXygZUTq7" },
    { "componente": "PSOF2", "link": "https://docs.google.com/forms/d/e/1FAIpQLSfDdVa3QimeWtlHi2VN3MOIFD5weMHGyPjONBmKvAO-P7cJZQ/viewform?usp=dialog" },
    { "componente": "PFE1", "link": "https://docs.google.com/forms/d/e/1FAIpQLSfwo_ryflJB7-lQYj4Y3Hpd_hliDMHjrD3fWhBbDrrjn40IiQ/viewform?usp=dialog" },
    { "componente": "PPDM1", "link": "https://docs.google.com/forms/d/e/1FAIpQLSdc-zy8VjuX6XRsi4pICces-9BKy13H62ugbM8WtOYwVa5FfA/viewform?usp=dialog" },
    { "componente": "PBE2", "link": "https://docs.google.com/forms/d/e/1FAIpQLSfDOtXoJPuHPz9Kype5Ar3E28KA7k-BFfLjlm5Nh0lUn9M08A/viewform?usp=dialog" },
];

fetch(uri)
    .then(resp => resp.json())
    .then(resp => dados = resp);

const form = document.querySelector('form');
form.addEventListener('submit', e => {
    e.preventDefault();
    document.querySelector('.modal').classList.add('oculto');
    aluno = dados.alunos.filter(aluno => aluno.matricula === form.matricula.value);
    if (aluno.length === 0) {
        alert('Aluno não encontrado');
        window.location.reload();
    } else {
        const titulo = document.createElement('h1');
        titulo.innerHTML = aluno[0].aluno;
        document.querySelector('header').appendChild(titulo);
        const sair = document.createElement('button');
        sair.innerHTML = 'Sair';
        sair.setAttribute('onclick', 'window.location.reload()');
        document.querySelector('footer').appendChild(sair);
        feedbacks = dados.feedbacks.filter(feedback => feedback.matricula == aluno[0].matricula);
        montarDashboard();
    }
})

async function montarDashboard() {
    const main = document.querySelector('main');
    const componentes = [];
    const atividades = [];
    let ultimoComponente = "";
    await dados.resultados.filter(resultados => resultados.matricula == aluno[0].matricula).forEach(resultado => {
        atividades.push({ componente: resultado.componente, atividade: resultado.atividade, nota: resultado.nota, peso: resultado.peso });
        if (resultado.componente != ultimoComponente) {
            componentes.push({ componente: resultado.componente, progresso: 0 });
            ultimoComponente = resultado.componente;
            const div = document.createElement('div');
            div.classList.add('card');
            div.id = resultado.componente;
            div.innerHTML = `<h2>${resultado.componente}</h2><div><label><b>Atividade</b></label><label><b>Peso</b></label><label><b>Nota</b></label></div>`;
            main.appendChild(div);
        }
    });

    await atividades.forEach(atividade => {
        const div = document.createElement('div');
        div.innerHTML = `<div><label>${atividade.atividade}:</label><label>${atividade.peso}</label><label>${atividade.nota == "" ? 0 : atividade.nota}</label></div>`;
        document.getElementById(atividade.componente).appendChild(div);
        componentes[componentes.findIndex(componente => componente.componente == atividade.componente)].progresso += parseFloat(atividade.nota == "" ? 0 : atividade.nota) * parseFloat(atividade.peso) / 10;
    });

    await componentes.forEach(componente => {
        const barra = document.createElement('div');
        if (componente.progresso < 50) {
            barra.setAttribute('style', `width: 100%;height: 5px;background-color: var(--p3);border: solid 1px var(--p4)`);
        } else {
            barra.setAttribute('style', `width: 100%;height: 5px;background-color: var(--poka);border: solid 1px var(--p4)`);
        }
        const progresso = document.createElement('div');
        if (componente.progresso < 50) {
            progresso.setAttribute('style', `width: ${componente.progresso * 2}px;height: 5px;background-color: var(--p2);`);
        } else {
            progresso.setAttribute('style', `width: ${componente.progresso * 2}px;height: 5px;background-color: var(--pok);`);
        }
        const p = document.createElement('p');
        p.classList.add('progresso');
        p.innerHTML = componente.progresso.toFixed(1);
        barra.appendChild(progresso);
        p.appendChild(barra);
        document.getElementById(componente.componente).appendChild(p);
        const feedback = document.createElement('p');
        feedback.classList.add('feedback');
        feedback.innerHTML = `<b>Feedback</b> ${feedbacks.find(feed => feed.componente == componente.componente && feed.matricula == aluno[0].matricula)?.comentario || ''}`;
        document.getElementById(componente.componente).appendChild(feedback);
        const autoavaliacao = document.createElement('p');
        autoavaliacao.classList.add('autoavaliacao');
        const avaliacao = autoavaliacoes.find(avaliacao => avaliacao.componente == componente.componente);
        if (avaliacao) {
            autoavaliacao.innerHTML = `<b>Autoavaliação</b> <a href="${avaliacao.link}" target="_blank">Clique aqui</a>`;
        } else {
            autoavaliacao.innerHTML = `<b>Autoavaliação</b> Não disponível`;
        }
        document.getElementById(componente.componente).appendChild(autoavaliacao);
    });
}