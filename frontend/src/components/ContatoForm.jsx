import { useState } from "react";

const VAZIO = { nome: "", sobrenome: "", telefone: "" };

export default function ContatoForm({ onSubmit, enviando }) {
  const [form, setForm] = useState(VAZIO);

  const alterar = (e) =>
    setForm((atual) => ({ ...atual, [e.target.name]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    // O pai retorna true quando o contato foi realmente salvo; só então limpamos o formulário.
    const salvou = await onSubmit({
      nome: form.nome.trim(),
      sobrenome: form.sobrenome.trim(),
      telefone: form.telefone.trim(),
    });
    if (salvou) setForm(VAZIO);
  };

  return (
    <form className="card form" onSubmit={enviar}>
      <h2>Novo contato</h2>

      <label>
        Nome
        <input
          name="nome"
          value={form.nome}
          onChange={alterar}
          placeholder="Ex.: Maria"
          required
        />
      </label>

      <label>
        Sobrenome
        <input
          name="sobrenome"
          value={form.sobrenome}
          onChange={alterar}
          placeholder="Ex.: Silva"
          required
        />
      </label>

      <label>
        Telefone
        <input
          name="telefone"
          value={form.telefone}
          onChange={alterar}
          placeholder="Ex.: (85) 99999-0000"
          inputMode="tel"
          required
        />
      </label>

      <button type="submit" className="btn primary" disabled={enviando}>
        {enviando ? "Salvando..." : "Cadastrar"}
      </button>
    </form>
  );
}
