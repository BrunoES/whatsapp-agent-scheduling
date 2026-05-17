# Ambiente docker necessário:

- docker run -d -v ollama:/root/.ollama -p 11434:11434 --name ollama ollama/ollama

- docker exec -it ollama ollama run llama3 (não supoerta tools)
ou
- docker exec -it ollama ollama run llama3.1 (suporta tools)

- docker run -d -p 3000:8080 --add-host=host.docker.internal:host-gateway -v open-webui:/app/backend/data --name open-webui --restart always ghcr.io/open-webui/open-webui:main

⚠️ Atenção ao detalhe: O argumento --add-host=host.docker.internal:host-gateway é crucial no Windows. Ele permite que o container da interface web consiga enxergar e conversar com o container do Ollama que está na sua máquina