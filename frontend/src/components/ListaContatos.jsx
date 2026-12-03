// Desafio extra: cada contato mostra todos os seus telefones agrupados.
export default function ListaContatos({ contatos }) {
  if (contatos.length === 0) {
    return (
      <section className="card">
        <h2>Contatos</h2>
        <p className="vazio">Nenhum contato cadastrado ainda.</p>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>
        Contatos <span className="contador">{contatos.length}</span>
      </h2>
      <ul className="lista">
        {contatos.map((c) => (
          <li key={c.id} className="contato">
            <div className="avatar">{c.nome[0].toUpperCase()}</div>
            <div className="dados">
              <strong>
                {c.nome} {c.sobrenome}
              </strong>
              <ul className="telefones">
                {c.telefones.map((t) => (
                  <li key={t.id}>{t.numero}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
