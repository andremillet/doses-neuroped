document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('dose-form');
    const medicacaoSelect = document.getElementById('medicacao');
    const resultadoDiv = document.getElementById('resultado');
    const resultadoTexto = document.getElementById('resultado-texto');

    let medicacoesData = {};

    // Carregar medicações do JSON
    fetch('medicacoes.json')
        .then(response => response.json())
        .then(data => {
            medicacoesData = data;
            const medicacoes = Object.keys(data);
            medicacoes.forEach(med => {
                const option = document.createElement('option');
                option.value = med;
                option.textContent = data[med].nomeComercial;
                medicacaoSelect.appendChild(option);
            });
        })
        .catch(error => {
            console.error('Erro ao carregar o arquivo de medicações:', error);
            resultadoDiv.classList.remove('hidden');
            resultadoTexto.innerHTML = `<p style="color: red;">Erro ao carregar dados das medicações. Verifique o console para mais detalhes.</p>`;
        });

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        const idade = parseFloat(document.getElementById('idade').value);
        const peso = parseFloat(document.getElementById('peso').value);
        const medicacaoId = document.getElementById('medicacao').value;

        if (!medicacaoId) {
            alert('Por favor, selecione uma medicação.');
            return;
        }

        const med = medicacoesData[medicacaoId];
        let htmlResultado = `<h3>${med.nomeComercial} (${med.principioAtivo})</h3>`;

        // Validações de idade e peso
        if (idade < med.idadeMinimaAnos) {
            htmlResultado += `<p style="color: red;">A idade mínima para o uso de ${med.principioAtivo} é de ${med.idadeMinimaAnos} anos.</p>`;
            resultadoTexto.innerHTML = htmlResultado;
            resultadoDiv.classList.remove('hidden');
            return;
        }

        // --- Lógica de Cálculo ---
        let doseInicialCalculada = med.doseInicial[0] * peso;
        let doseManutencaoCalculada = med.doseManutencao[0] * peso;

        // Ajuste para dose máxima, se aplicável
        if (doseInicialCalculada > med.doseMaximaDiaria) {
            doseInicialCalculada = med.doseMaximaDiaria;
        }
        if (doseManutencaoCalculada > med.doseMaximaDiaria) {
            doseManutencaoCalculada = med.doseMaximaDiaria;
        }
        
        htmlResultado += `<h4>Dose Sugerida (Peso: ${peso} kg)</h4>`;

        // Dose Inicial
        htmlResultado += `<p><strong>Dose Inicial:</strong> ${med.doseInicial.join('-')} mg/kg/dia</p>`;
        htmlResultado += `<p><strong>Dose Calculada:</strong> ${doseInicialCalculada.toFixed(2)} mg/dia</p>`;
        
        // Dose Manutenção
        htmlResultado += `<p><strong>Dose de Manutenção:</strong> ${med.doseManutencao.join('-')} mg/kg/dia</p>`;
        htmlResultado += `<p><strong>Dose Calculada:</strong> ${doseManutencaoCalculada.toFixed(2)} mg/dia</p>`;

        htmlResultado += `<p style="font-size: 0.8rem; color: #555;">Dose máxima diária: ${med.doseMaximaDiaria} mg</p>`;

        // Apresentações
        htmlResultado += `<h4>Apresentações Comuns:</h4>`;
        med.apresentacoes.forEach(ap => {
            if (ap.tipo === 'solucao_oral') {
                const doseEmMl = (doseManutencaoCalculada / ap.concentracao).toFixed(2);
                htmlResultado += `<p><strong>Solução Oral (${ap.concentracao} mg/mL):</strong> ${doseEmMl} mL por dia.</p>`;
            } else if (ap.tipo === 'comprimido') {
                htmlResultado += `<p><strong>Comprimidos:</strong> ${ap.dosagens.join(' mg, ')} mg.</p>`;
            }
        });

        resultadoTexto.innerHTML = htmlResultado;
        resultadoDiv.classList.remove('hidden');
    });
});