const API_URL = "https://api-mural.onrender.com/recados";

const cores = [
    "rgba(66, 135, 245, 0.9)",   // Azul
    "rgba(255, 235, 59, 0.9)",   // Amarelo
    "rgba(255, 152, 0, 0.9)",    // Laranja
    "rgba(255, 105, 180, 0.9)",  // Rosa
    "rgba(76, 175, 80, 0.9)"     // Verde
];

let recadosGlobais = [];
let ordenacaoAtual = 'autor';

// Função para buscar os recados via GET
async function fetchRecados() {
    const container = document.getElementById("recados-container");
    container.innerHTML = "<p style='color:black;text-align:center;'>𝑪𝒂𝒓𝒓𝒆𝒈𝒂𝒏𝒅𝒐 𝒓𝒆𝒄𝒂𝒅𝒐𝒔...</p>";

    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error(`Erro HTTP: ${response.status}`);

        const recados = await response.json();
        recadosGlobais = recados;
        ordenarEExibir(recadosGlobais);
    } catch (error) {
        console.error("Erro ao buscar recados:", error);
        container.innerHTML = "<p style='color:black;text-align:center;'>𝑵𝒂̃𝒐 𝒇𝒐𝒊 𝒑𝒐𝒔𝒔𝒊́𝒗𝒆𝒍 𝒄𝒂𝒓𝒓𝒆𝒈𝒂𝒓 𝒐𝒔 𝒓𝒆𝒄𝒂𝒅𝒐𝒔.</p>";
    }
}

// Função que ordena os recados e exibe
function ordenarEExibir(recados) {
    if (ordenacaoAtual === 'autor') {
        recados.sort((a, b) => {
            const autorA = (a.author || "").toLowerCase();
            const autorB = (b.author || "").toLowerCase();
            return autorA.localeCompare(autorB);
        });
    } else {
        recados.sort((a, b) => {
            // CORREÇÃO: Usando 'createdAt' para obter a data correta da API
            const dataA = new Date(a.createdAt);
            const dataB = new Date(b.createdAt);
            return dataB - dataA;
        });
    }
    displayRecados(recados);
}

// Função que monta e mostra os recados na tela
function displayRecados(recados) {
    const container = document.getElementById("recados-container");
    container.innerHTML = "";

    if (!recados || recados.length === 0) {
        container.innerHTML = "<p style='color:white;text-align:center;'>Nenhum recado encontrado.</p>";
        return;
    }

    recados.forEach((recado, index) => {
        const card = document.createElement("div");
        card.classList.add("recado-card");
        card.style.backgroundColor = cores[index % cores.length];

        const header = document.createElement("div");
        header.classList.add("recado-header");

        const autor = document.createElement("strong");
        autor.textContent = recado.author || "Autor desconhecido";

        const dataCriacao = document.createElement("span");
        // CORREÇÃO: Usando 'createdAt' para obter a data correta da API
        if (recado.createdAt) {
            const data = new Date(recado.createdAt);
            const dia = String(data.getDate()).padStart(2, '0');
            const mes = String(data.getMonth() + 1).padStart(2, '0');
            const ano = data.getFullYear();
            const horas = String(data.getHours()).padStart(2, '0');
            const minutos = String(data.getMinutes()).padStart(2, '0');
            dataCriacao.textContent = `${dia}/${mes}/${ano}, ${horas}:${minutos}`;
        } else {
            dataCriacao.textContent = "Data não informada";
        }

        header.appendChild(autor);
        header.appendChild(dataCriacao);

        const mensagem = document.createElement("p");
        mensagem.textContent = recado.message || "Sem mensagem";

        card.appendChild(header);
        card.appendChild(mensagem);
        container.appendChild(card);
    });
}

// Abre ou fecha o formulário para adicionar recado
function toggleFormAdd() {
    const form = document.getElementById("form-add");
    form.classList.toggle("oculto");
}

// Função para publicar um novo recado via POST
async function publicarRecado() {
    const inputAutor = document.getElementById("input-autor");
    const inputRecado = document.getElementById("input-recado");

    const novoRecado = {
        author: inputAutor.value.trim(),
        message: inputRecado.value.trim(),
        // CORREÇÃO: Usando 'createdAt' para o campo de data
        createdAt: new Date().toISOString()
    };

    if (!novoRecado.author || !novoRecado.message) {
        alert("Por favor, preencha o nome do autor e o recado.");
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(novoRecado)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Erro ao enviar recado: ${response.status} - ${errorText}`);
        }

        const recadoCriado = await response.json();

        recadosGlobais.push(recadoCriado);
        ordenarEExibir(recadosGlobais);

        inputAutor.value = "";
        inputRecado.value = "";
        toggleFormAdd();

    } catch (error) {
        console.error("Erro ao publicar recado:", error);
        alert("Erro ao publicar recado. Verifique o console para mais detalhes.");
    }
}

// Configura eventos depois que o DOM carrega
document.addEventListener("DOMContentLoaded", () => {
    fetchRecados();

    // Dropdown ordenar
    const btnOrdenar = document.getElementById("btn-ordenar");
    const dropdown = document.getElementById("dropdown-content");

    btnOrdenar.addEventListener("click", () => {
        dropdown.classList.toggle("show");
    });

    window.addEventListener("click", e => {
        if (!e.target.matches('#btn-ordenar') && !e.target.closest('.dropdown-content')) {
            dropdown.classList.remove("show");
        }
    });

    dropdown.querySelectorAll('a').forEach(link => {
        link.addEventListener("click", e => {
            e.preventDefault();
            const novaOrdenacao = link.getAttribute('data-ordenacao');
            if (novaOrdenacao && novaOrdenacao !== ordenacaoAtual) {
                ordenacaoAtual = novaOrdenacao;
                ordenarEExibir(recadosGlobais);
                btnOrdenar.firstChild.textContent = novaOrdenacao === 'autor' ? 'Ordenar por Autor ' : 'Ordenar por Data ';
                dropdown.classList.remove("show");
            }
        });
    });

    // Botão adicionar recado
    const btnAdd = document.getElementById("btn-add");
    btnAdd.addEventListener("click", toggleFormAdd);

    // Botão publicar recado
    const btnPublicar = document.getElementById("btn-publicar");
    btnPublicar.addEventListener("click", publicarRecado);
});