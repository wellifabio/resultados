const turmas = [];
const alunos = [];
const resultados = [];

async function carregar() {
    await fetch('./dados/turmas.json')
        .then(response => response.json())
        .then(data => {
            data.forEach(turma => {
                turmas.push(turma);
            });
        });

    await fetch('./dados/alunos.json')
        .then(response => response.json())
        .then(data => {
            data.forEach(aluno => {
                alunos.push(aluno);
            });
        });

    await fetch('./dados/resultados.json')
        .then(response => response.json())
        .then(data => {
            data.forEach(resultado => {
                resultados.push(resultado);
            });
        });
    await resultadosAtribuiId();
    await iniciarBotoesTurmas();
}

async function iniciarBotoesTurmas() {
    const nav = document.querySelector('nav');
    turmas.forEach(turma => {
        const button = document.createElement('button');
        button.textContent = turma.turma;
        button.setAttribute('onclick', 'exibirTurma(this)');
        button.onclick = () => {
            exibirTurma(turma);
        };
        nav.appendChild(button);
    });
    const footer = document.querySelector('footer');
    const button = document.createElement('button');
    button.textContent = 'Salvar';
    button.setAttribute('onclick', 'salvar()');
    footer.appendChild(button);
}

function filtrarResultadosPorAluno(aluno) {
    return resultados.filter(resultado => resultado.matricula === aluno.matricula);
}

function exibirTurma(btn) {
    const main = document.querySelector('main');
    main.innerHTML = '';
    const h2 = document.createElement('h2');
    h2.textContent = btn.turma;
    main.appendChild(h2);
    const table = document.createElement('table');
    const theader = document.createElement('thead');
    const tbody = document.createElement('tbody');
    const tr = document.createElement('tr');
    const th0 = document.createElement('th');
    const th1 = document.createElement('th');
    th0.textContent = 'Matrícula';
    th1.textContent = 'Aluno';
    tr.appendChild(th0);
    tr.appendChild(th1);
    const alunosDaTurma = alunos.filter(aluno => aluno.turma === btn.turma);
    resultados.filter(resultados => resultados.matricula == alunosDaTurma[0].matricula).forEach(resultado => {
        const th = document.createElement('th');
        th.innerHTML = resultado.componente + "<br>" + resultado.atividade;
        tr.appendChild(th);
    });
    theader.appendChild(tr);
    table.appendChild(theader);
    table.appendChild(tbody);
    main.appendChild(table);
    alunosDaTurma.forEach(aluno => {
        const tr = document.createElement('tr');
        const td0 = document.createElement('td');
        const td1 = document.createElement('td');
        td0.textContent = aluno.matricula;
        td1.textContent = aluno.aluno;
        tr.appendChild(td0);
        tr.appendChild(td1);
        resultados.filter(resultados => resultados.matricula == aluno.matricula).forEach(resultado => {
            const td = document.createElement('td');
            td.setAttribute('contenteditable', 'true');
            td.setAttribute('onkeyup', 'atualizarNota(this)');
            td.classList.add('nota');
            td.id = resultado.id;
            td.innerHTML = resultado.nota;
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });
}

async function resultadosAtribuiId() {
    resultados.forEach((resultado, index) => {
        resultado.id = index;
    });
}

function atualizarNota(td) {
    const resultado = resultados.find(resultado => resultado.id == td.id);
    resultado.nota = td.innerHTML;
}

function salvar() {
    //Remover a propriedade id
    resultados.forEach(resultado => {
        delete resultado.id;
    });
    const data = JSON.stringify(resultados);
    //Exportar um aquivo JSON para Download
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resultados.json';
    a.click();
}