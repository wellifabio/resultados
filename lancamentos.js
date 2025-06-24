const uri = './dados/dados.json';
var turmas = [];
var alunos = [];
var resultados = [];
var feedbacks = [];

const dadosLocais = JSON.parse(window.localStorage.getItem('resultados'));

if (dadosLocais) {
    turmas = dadosLocais.turmas ? dadosLocais.turmas : [];
    alunos = dadosLocais.alunos ? dadosLocais.alunos : [];
    resultados = dadosLocais.resultados ? dadosLocais.resultados : [];
    feedbacks = dadosLocais.feedbacks ? dadosLocais.feedbacks : [];
    resultadosAtribuiId();
    iniciarBotoesTurmas();
}

async function carregarWeb() {
    await fetch(uri)
        .then(response => response.json())
        .then(dados => {
            dados.turmas.forEach(turma => {
                turmas.push(turma);
            });
            dados.alunos.forEach(aluno => {
                alunos.push(aluno);
            });
            dados.resultados.forEach(resultado => {
                resultados.push(resultado);
            });
            dados.feedbacks.forEach(feedback => {
                feedbacks.push(feedback);
            });
        });
    await resultadosAtribuiId();
    await iniciarBotoesTurmas();
}

async function carregarArquivo() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async () => {
        const file = input.files[0];
        const reader = new FileReader();
        reader.onload = () => {
            const data = JSON.parse(reader.result);
            turmas.length = 0;
            alunos.length = 0;
            resultados.length = 0;
            feedbacks.length = 0;
            data.turmas.forEach(turma => {
                turmas.push(turma);
            });
            data.alunos.forEach(aluno => {
                alunos.push(aluno);
            });
            data.resultados.forEach(resultado => {
                resultados.push(resultado);
            });
            data.feedbacks.forEach(feedback => {
                feedbacks.push(feedback);
            });
            resultadosAtribuiId();
            iniciarBotoesTurmas();
        };
        reader.readAsText(file);
    };
    input.click();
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
    const button1 = document.createElement('button');
    document.querySelector('footer').innerHTML = '';
    button1.textContent = 'Limpar';
    button1.setAttribute('onclick', 'limparDados()');
    footer.appendChild(button1);
    const button2 = document.createElement('button');
    button2.textContent = 'Salvar';
    button2.setAttribute('onclick', 'salvar()');
    footer.appendChild(button2);
    const button3 = document.createElement('button');
    button3.textContent = 'Exportar JSON';
    button3.setAttribute('onclick', 'exportar()');
    footer.appendChild(button3);
    const button4 = document.createElement('button');
    button4.textContent = 'Adicionar Turma';
    button4.setAttribute('onclick', 'novaTurma.classList.remove("oculto")');
    footer.appendChild(button4);
    await reordenarResultados();
    await window.localStorage.setItem('resultados', JSON.stringify({ turmas, alunos, resultados }));
}

function exibirTurma(btn) {
    const main = document.querySelector('main');
    main.innerHTML = '';
    const h2 = document.createElement('h2');
    h2.innerHTML = `
        ${btn.turma}<button onclick="novaAtividade.classList.remove('oculto')">Nova Atividade</button>
    `;
    document.querySelector('#novaAtividade form').turma.value = btn.turma;
    main.appendChild(h2);
    if (resultados.filter(resultado => resultado.matricula == alunos.find(aluno => aluno.turma === btn.turma).matricula).length > 0) {
        const table = document.createElement('table');
        const theader = document.createElement('thead');
        const tbody = document.createElement('tbody');
        //Montando o cabeçalho da tabela
        const tr = document.createElement('tr');
        const th0 = document.createElement('th');
        const th1 = document.createElement('th');
        th0.textContent = 'Matrícula';
        th1.textContent = 'Aluno';
        tr.appendChild(th0);
        tr.appendChild(th1);
        const alunosDaTurma = alunos.filter(aluno => aluno.turma === btn.turma);
        const componentes = [];
        let ultimoComponente = "";
        resultados.filter(resultados => resultados.matricula == alunosDaTurma[0].matricula).forEach(resultado => {
            const th = document.createElement('th');
            th.innerHTML = `
                ${resultado.componente}
                <br>${resultado.atividade}
                <br>${resultado.peso}/10<button class="excluir" onclick="excluir('${btn.turma}','${resultado.componente}','${resultado.atividade}')">-</button>`;
            tr.appendChild(th);
            if (resultado.componente != ultimoComponente) {
                componentes.push({ componente: resultado.componente, peso: 10 });
                ultimoComponente = resultado.componente;
            }
        });
        componentes.forEach(componente => {
            const th = document.createElement('th');
            th.innerHTML = componente.componente + "<br>" + componente.peso;
            tr.appendChild(th);
        });
        theader.appendChild(tr);
        table.appendChild(theader);
        table.appendChild(tbody);
        main.appendChild(table);
        //Montando o corpo da tabela
        alunosDaTurma.forEach(aluno => {
            const tr = document.createElement('tr');
            const td0 = document.createElement('td');
            const td1 = document.createElement('td');
            td0.textContent = aluno.matricula;
            td1.textContent = aluno.aluno;
            tr.appendChild(td0);
            tr.appendChild(td1);
            componentes.forEach(componente => {
                componente.progresso = 0
            });
            resultados.filter(resultados => resultados.matricula == aluno.matricula).forEach(resultado => {
                const td = document.createElement('td');
                td.setAttribute('contenteditable', 'true');
                td.setAttribute('onkeyup', 'atualizarNota(this)');
                td.classList.add('nota');
                td.id = resultado.id;
                td.innerHTML = resultado.nota == "" ? 0 : resultado.nota;
                tr.appendChild(td);
                componentes[componentes.findIndex(componente => componente.componente == resultado.componente)].progresso += parseFloat(resultado.nota == "" ? 0 : resultado.nota) * parseFloat(resultado.peso) / 10;
            });
            componentes.forEach(componente => {
                const barra = document.createElement('div');
                if (componente.progresso < 50) {
                    barra.setAttribute('style', `width: 100%;height: 5px;background-color: var(--p3);border: solid 1px var(--p4)`);
                } else {
                    barra.setAttribute('style', `width: 100%;height: 5px;background-color: var(--poka);border: solid 1px var(--p4)`);
                }
                const progresso = document.createElement('div');
                if (componente.progresso < 50) {
                    progresso.setAttribute('style', `width: ${componente.progresso}px;height: 5px;background-color: var(--p2);`);
                } else {
                    progresso.setAttribute('style', `width: ${componente.progresso}px;height: 5px;background-color: var(--pok);`);
                }
                const td = document.createElement('td');
                td.classList.add('nota');
                const feedbackIndice = feedbacks.findIndex(feedback => feedback.matricula == aluno.matricula && feedback.componente == componente.componente);
                td.innerHTML = `<a class='${feedbackIndice == -1 ? "semFeedback" : "comFeedback"}' onclick="abrirJanela('${aluno.matricula}','${componente.componente}')">${componente.progresso.toFixed(1)}</a><br>`;
                barra.appendChild(progresso);
                td.appendChild(barra);
                tr.appendChild(td);
            });
            tbody.appendChild(tr);
        });
    }
}

function reordenarResultados() {
    resultados.sort((a, b) => {
        if (a.matricula < b.matricula) return -1;
        if (a.matricula > b.matricula) return 1;
        if (a.componente < b.componente) return -1;
        if (a.componente > b.componente) return 1;
        if (a.atividade < b.atividade) return -1;
        if (a.atividade > b.atividade) return 1;
        return 0;
    });
};

function limparDados() {
    window.localStorage.clear();
    window.localStorage.removeItem('resultados');
    window.location.reload();
}

async function resultadosAtribuiId() {
    resultados.forEach((resultado, index) => {
        resultado.id = index;
        //Adicionar também a turma
        resultado.turma = alunos.find(aluno => aluno.matricula === resultado.matricula).turma;
    });
}

function atualizarNota(td) {
    const resultado = resultados.find(resultado => resultado.id == td.id);
    resultado.nota = td.innerHTML;
}

function salvar() {
    window.localStorage.setItem('resultados', JSON.stringify({ turmas, alunos, resultados, feedbacks }));
    window.location.reload();
}

function exportar() {
    //Remover a propriedade id
    resultados.forEach(resultado => {
        delete resultado.id;
    });
    const data = JSON.stringify({ turmas, alunos, resultados, feedbacks });
    //Exportar um aquivo JSON para Download
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dados.json';
    a.click();
}

const fnovaAtividade = document.querySelector('#novaAtividade form');
fnovaAtividade.onsubmit = (e) => {
    e.preventDefault();
    alunos.filter(aluno => aluno.turma === fnovaAtividade.turma.value).forEach(aluno => {
        resultados.push({
            matricula: aluno.matricula,
            componente: fnovaAtividade.componente.value,
            atividade: fnovaAtividade.atividade.value,
            peso: fnovaAtividade.peso.value,
            nota: '',
            turma: fnovaAtividade.turma.value
        });
    });
    reordenarResultados();
    resultadosAtribuiId();
    exibirTurma({ turma: fnovaAtividade.turma.value });
    window.localStorage.setItem('resultados', JSON.stringify({ turmas, alunos, resultados, feedbacks }));
    fnovaAtividade.reset();
    novaAtividade.classList.add('oculto');
};

const fnovaTurma = document.querySelector('#novaTurma form');
fnovaTurma.onsubmit = (e) => {
    e.preventDefault();
    turmas.push({ turma: fnovaTurma.turma.value });
    fnovaTurma.alunos.value.split('\n').forEach(aluno => {
        alunos.push({ matricula: aluno.split(',')[0], aluno: aluno.split(',')[1], turma: fnovaTurma.turma.value });
    });
    salvar();
};

function excluir(turma, componente, atividade) {
    if (confirm(`Deseja realmente excluir a atividade ${atividade} do componente ${componente} e turma ${turma}?`)) {
        resultados = resultados.filter(resultado => resultado.turma != turma || resultado.componente != componente || resultado.atividade != atividade);
        reordenarResultados();
        resultadosAtribuiId();
        exibirTurma({ turma: fnovaAtividade.turma.value });
        window.localStorage.setItem('resultados', JSON.stringify({ turmas, alunos, resultados, feedbacks }));
    }
}

const formFeedback = document.querySelector('#feedback form');
formFeedback.addEventListener('submit', (e) => {
    e.preventDefault();
    if (formFeedback.indice.value >= 0) {
        feedbacks[formFeedback.indice.value].comentario = formFeedback.comentario.value;
    } else {
        feedbacks.push({
            matricula: formFeedback.matricula.value,
            componente: formFeedback.componente.value,
            comentario: formFeedback.comentario.value
        });
    }
    window.localStorage.setItem('resultados', JSON.stringify({ turmas, alunos, resultados, feedbacks }));
    formFeedback.reset();
    feedback.classList.add('oculto');

});

function abrirJanela(matricula, componente) {
    const feedback = document.querySelector('#feedback');
    const aluno = alunos.find(aluno => aluno.matricula == matricula);
    document.querySelector('#feedback h2').innerHTML = aluno.aluno;
    document.querySelector('#feedback label').innerHTML = `Digite o feedback do compomente: ${componente}`;
    const indice = feedbacks.findIndex(feedback => feedback.matricula == matricula && feedback.componente == componente);
    formFeedback.reset();
    formFeedback.indice.value = indice;
    formFeedback.matricula.value = matricula;
    formFeedback.componente.value = componente;
    formFeedback.comentario.value = indice >= 0 ? feedbacks[indice].comentario : '';
    feedback.classList.remove('oculto');
}