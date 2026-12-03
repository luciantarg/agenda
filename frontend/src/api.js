// Camada de acesso à API (leitura e escrita no MySQL via backend).

async function requisitar(url, opcoes) {
  const resposta = await fetch(url, opcoes);
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(dados.erro || "Erro ao se comunicar com o servidor.");
  }
  return dados;
}

const json = (corpo) => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(corpo),
});

export const listarContatos = () => requisitar("/api/contatos");

export const verificarNome = (nome) =>
  requisitar(`/api/contatos/verificar?nome=${encodeURIComponent(nome)}`);

export const criarContato = (contato) =>
  requisitar("/api/contatos", json(contato));

export const adicionarTelefone = (id, telefone) =>
  requisitar(`/api/contatos/${id}/telefones`, json({ telefone }));
