var dados = {};
var aluno = [];

fetch('./dados/dados.json')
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
        montarDashboard();
    }
})

function montarDashboard() {
    const main = document.querySelector('main');
    const componentes = [];
    const atividades = [];
    let ultimoComponente = "";
    dados.resultados.filter(resultados => resultados.matricula == aluno[0].matricula).forEach(resultado => {
        atividades.push({ componente: resultado.componente, atividade: resultado.atividade, nota: resultado.nota });
        if (resultado.componente != ultimoComponente) {
            componentes.push({ componente: resultado.componente });
            ultimoComponente = resultado.componente;
            const div = document.createElement('div');
            div.classList.add('card');
            div.id = resultado.componente;
            div.innerHTML = `<h2>${resultado.componente}</h2>`;
            main.appendChild(div);
            componentes[componentes.findIndex(componente => componente.componente == resultado.componente)].progresso += parseFloat(resultado.nota == "" ? 0 : resultado.nota) * parseFloat(resultado.peso) / 10;
        }
    });
    atividades.forEach(atividade => {
        const div = document.createElement('div');
        div.innerHTML = `<p>${atividade.atividade} ${atividade.nota}</p>`;
        document.getElementById(atividade.componente).appendChild(div);
    });
    componentes.forEach(componente => {
        const barra = document.createElement('div');
        barra.setAttribute('style', `width: 100%;height: 5px;background-color: var(--p3);border: solid 1px var(--p4)`);
        const progresso = document.createElement('div');
        progresso.setAttribute('style', `width: ${componente.progresso}px;height: 5px;background-color: var(--p2);`);
        const p = document.createElement('p');
        p.classList.add('nota');
        p.innerHTML = componente.progresso.toFixed(1);
        barra.appendChild(progresso);
        p.appendChild(barra);
        document.getElementById(componente.componente).appendChild(p);
    });
}