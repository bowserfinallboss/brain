import { useState } from 'react'
import { useUpdateProject } from '../../../api/projects'
import { Card, Textarea } from '../../../components/ui'
import type { Project } from '../../../../shared/types'
import { useProjectOutletContext } from '../useProjectContext'

const FIELDS: { key: keyof Project; label: string; question: string }[] = [
  { key: 'canvasProblem', label: 'Problema', question: 'Qual problema estamos resolvendo?' },
  { key: 'canvasAudience', label: 'Público / Usuário', question: 'Para quem estamos fazendo isso?' },
  { key: 'canvasObjective', label: 'Objetivo', question: 'O que queremos alcançar?' },
  { key: 'canvasHypothesis', label: 'Hipótese', question: 'O que acreditamos?' },
  { key: 'canvasExpectedResult', label: 'Resultado esperado', question: 'O que esperamos conseguir?' },
  { key: 'canvasScope', label: 'Escopo', question: 'O que será feito?' },
  { key: 'canvasOutOfScope', label: 'Fora do escopo', question: 'O que não será feito?' },
  { key: 'canvasRisks', label: 'Riscos', question: 'O que pode comprometer o projeto?' },
]

export function Canvas() {
  const { project } = useProjectOutletContext()
  const update = useUpdateProject()

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {FIELDS.map((field) => (
        <CanvasCard
          key={field.key}
          label={field.label}
          question={field.question}
          value={(project[field.key] as string | null) ?? ''}
          onSave={(value) => update.mutate({ id: project.id, data: { [field.key]: value } })}
        />
      ))}
    </div>
  )
}

function CanvasCard({
  label,
  question,
  value,
  onSave,
}: {
  label: string
  question: string
  value: string
  onSave: (value: string) => void
}) {
  const [text, setText] = useState(value)

  return (
    <Card className="flex flex-col gap-2">
      <div>
        <h3 className="text-sm font-semibold text-slate-800">{label}</h3>
        <p className="text-xs text-slate-400">{question}</p>
      </div>
      <Textarea
        rows={4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          if (text !== value) onSave(text)
        }}
        placeholder="Clique para escrever..."
      />
    </Card>
  )
}
