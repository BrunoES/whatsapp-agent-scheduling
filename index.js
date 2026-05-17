import ollama from 'ollama';

// 1. Simulação da sua função real que vai no Banco de Dados
async function consultarHorariosBanco(data) {
  console.log(`\n[Banco de Dados] Executando query para a data: ${data}...`);
  
  // Aqui entraria sua query real (PostgreSQL, MySQL, MongoDB, etc.)
  // Simulando o retorno do banco de dados:
  const agendamentos = {
    "2026-05-18": ["09:00", "14:00", "16:30"],
    "2026-05-19": ["10:00", "11:00"]
  };

  return agendamentos[data] || [];
}

// 2. Definição da ferramenta (Tool) que explicamos para a IA que ela possui
const ferramentasDisponiveis = [
  {
    type: 'function',
    function: {
      name: 'consultarHorariosBanco',
      description: 'Consulta os horários de atendimento disponíveis no banco de dados para uma data específica.',
      parameters: {
        type: 'object',
        properties: {
          data: {
            type: 'string',
            description: 'A data no formato AAAA-MM-DD (Ex: 2026-05-18)',
          },
        },
        required: ['data'],
      },
    },
  },
];

// 3. Função principal que processa a mensagem do WhatsApp
async function processarMensagemWhatsapp(mensagemCliente) {
  // Histórico de mensagens que será enviado ao modelo
  const mensagens = [
    { 
      role: 'system', 
      content: 'Você é um assistente virtual de agendamento simpático para o WhatsApp. Hoje é domingo, 17 de maio de 2026. Use as ferramentas disponíveis para consultar o banco de dados antes de responder sobre horários.' 
    },
    { role: 'user', content: mensagemCliente }
  ];

  console.log(`Cliente disse: "${mensagemCliente}"`);

  // Primeira chamada: Pergunta para a IA o que fazer
  const respostaIA = await ollama.chat({
    model: 'llama3.1',
    messages: mensagens,
    tools: ferramentasDisponiveis // Passamos as ferramentas que ela pode usar
  });

  // Verificamos se a IA decidiu que precisa chamar a função do banco de dados
  if (respostaIA.message.tool_calls && respostaIA.message.tool_calls.length > 0) {
    const chamadaDeFuncao = respostaIA.message.tool_calls[0];
    
    if (chamadaDeFuncao.function.name === 'consultarHorariosBanco') {
      // Extrai os argumentos que a própria IA descobriu (ex: converteu "amanhã" para a data correta)
      const argumentos = chamadaDeFuncao.function.arguments;
      
      // Executa a função real do seu Node.js buscando no banco
      const resultadoBanco = await consultarHorariosBanco(argumentos.data);
      
      // Adiciona o pedido da IA e o resultado do banco no histórico da conversa
      mensagens.push(respostaIA.message);
      mensagens.push({
        role: 'tool',
        content: JSON.stringify({ horariosDisponiveis: resultadoBanco }),
        name: chamadaDeFuncao.function.name
      });

      // Segunda chamada: Envia os dados do banco de volta para a IA formular a resposta final
      const respostaFinal = await ollama.chat({
        model: 'llama3.1',
        messages: mensagens
      });

      return respostaFinal.message.content;
    }
  }

  // Se ela não precisou de ferramentas, apenas retorna a resposta direta
  return respostaIA.message.content;
}

// === TESTANDO O BOT CORRETAMENTE ===
(async () => {
  try {
    console.log("Iniciando teste do agente...\n");
    
    const respostaParaEnviarAoWhatsapp = await processarMensagemWhatsapp(
      "Olá! Você tem algum horário livre para amanhã, segunda-feira dia 18/05?"
    );

    console.log("\n=== TEXTO A SER ENVIADO PARA O WHATSAPP ===");
    console.log(respostaParaEnviarAoWhatsapp);
  } catch (error) {
    console.error("Ocorreu um erro durante a execução:", error);
  }
})();