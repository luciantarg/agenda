import { useState } from "react";

// Pergunta se o usuário quer adicionar o novo telefone a um contato já existente.
export default function DuplicadoModal({
  novo,
  existentes,
  onConfirmar,
  onRecusar,
  onCancelar,
}) {
  // Pode haver mais de um contato com o mesmo nome (ex.: Maria Silva e Maria Souza).
  const [escolhido, setEscolhido] = useState(existentes[0].id);

  return (
    <div className="overlay" role="dialog" aria-modal="true">
      <div className="modal">
        <h3>Já existe um contato com o nome "{novo.nome}"</h3>
        <p>
          Deseja adicionar o telefone <strong>{novo.telefone}</strong> a um
          contato já existente?
        </p>

        <ul className="opcoes">
          {existentes.map((c) => (
            <li key={c.id}>
              <label>
                <input
                  type="radio"
                  name="existente"
                  checked={escolhido === c.id}
                  onChange={() => setEscolhido(c.id)}
                />
                <span>
                  {c.nome} {c.sobrenome}
                  <small>
                    {c.telefones.map((t) => t.numero).join(" · ") ||
                      "sem telefones"}
                  </small>
                </span>
              </label>
            </li>
          ))}
        </ul>

        <div className="acoes">
          <button className="btn primary" onClick={() => onConfirmar(escolhido)}>
            Sim, adicionar ao existente
          </button>
          <button className="btn" onClick={onRecusar}>
            Não, criar novo contato
          </button>
          <button className="btn link" onClick={onCancelar}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
