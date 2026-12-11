import { FileSearch, Info } from "lucide-react";
import type { LiveSourceAnalysis } from "@/features/source-analysis/application/use-source-analysis";
import type {
  SourceClass,
  SourceField,
} from "@/features/source-analysis/domain/source-analysis";

function Initializer({ field }: { field: SourceField }) {
  if (field.initializer.kind === "none")
    return <span className="source-unset">No explicit initializer</span>;
  return (
    <>
      <code>{field.initializer.source}</code>
      <span className="source-value-label">
        {field.initializer.kind === "literal"
          ? "Source literal"
          : "Expression · not evaluated"}
      </span>
    </>
  );
}

function ClassDeclaration({ declaration }: { declaration: SourceClass }) {
  return (
    <article className="source-class" aria-label={`Class ${declaration.name}`}>
      <header>
        <div>
          <span className="eyebrow">CLASS DECLARATION</span>
          <h4>{declaration.name}</h4>
        </div>
        <span className="source-line">Line {declaration.location.line}</span>
      </header>
      <h5>
        Declared fields <span>{declaration.fields.length}</span>
      </h5>
      {declaration.fields.length ? (
        <div className="source-table-scroll">
          <table className="source-fields">
            <caption className="sr-only">
              Fields declared in {declaration.name}; initializer source is not
              runtime state
            </caption>
            <thead>
              <tr>
                <th scope="col">Declaration</th>
                <th scope="col">Scope</th>
                <th scope="col">Initializer source</th>
              </tr>
            </thead>
            <tbody>
              {declaration.fields.map((field) => (
                <tr key={`${field.location.line}:${field.location.column}`}>
                  <td>
                    <span className="field-type">{field.type}</span>
                    <code>{field.name}</code>
                  </td>
                  <td>
                    <span
                      className={`scope-label${field.isStatic ? " static-scope" : ""}`}
                    >
                      {field.isStatic ? "static" : "instance"}
                    </span>
                  </td>
                  <td>
                    <Initializer field={field} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="source-empty">No fields declared.</p>
      )}
      <h5>
        Constructors & methods <span>{declaration.callables.length}</span>
      </h5>
      {declaration.callables.length ? (
        <ul className="source-callables">
          {declaration.callables.map((callable) => (
            <li key={`${callable.location.line}:${callable.location.column}`}>
              <div>
                <span className="source-value-label">{callable.kind}</span>
                <code>{callable.signature}</code>
              </div>
              <span className="source-line">L{callable.location.line}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="source-empty">
          No explicit constructors or methods declared.
        </p>
      )}
    </article>
  );
}

export function ClassOverview({ analysis }: { analysis: LiveSourceAnalysis }) {
  const { result, pending } = analysis;
  return (
    <section
      className="class-overview"
      aria-label="Live source overview"
      aria-busy={pending}
    >
      <div className="source-overview-heading">
        <div>
          <h3>
            <FileSearch size={17} />
            Live declarations
          </h3>
          <p>Class and field information from your current source.</p>
        </div>
        <span className="live-label">SOURCE</span>
      </div>
      <div className="source-status" role="status">
        {pending
          ? "Analyzing source…"
          : result?.status === "invalid"
            ? "Analysis blocked · check diagnostics below the editor."
            : result?.status === "partial"
              ? "Partial overview · limitations reported in diagnostics."
              : result?.status === "empty"
                ? "Start with a class declaration, or restore the example."
                : "Source overview is up to date."}
      </div>
      {result?.classes.map((declaration) => (
        <ClassDeclaration
          key={`${declaration.location.line}:${declaration.location.column}`}
          declaration={declaration}
        />
      ))}
      {!pending && !result?.classes.length && (
        <div className="source-no-classes">
          <FileSearch size={27} />
          <p>No class overview available</p>
        </div>
      )}
      <p className="source-model-note">
        <Info size={13} />
        Declarations and initializer text only. Method bodies are not analyzed
        for behavior. No runtime values or physical JVM layout are shown; JVM
        implementations vary.
      </p>
    </section>
  );
}
