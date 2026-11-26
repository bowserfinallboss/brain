import { useState } from 'react'
import { SegmentedControl } from '../../components/ui'
import { IdeasPortfolio } from './IdeasPortfolio'
import { ProjectsPortfolio } from './ProjectsPortfolio'

export function PortfolioSection() {
  const [tab, setTab] = useState<'projetos' | 'ideias'>('projetos')
  const [view, setView] = useState<'cards' | 'status'>('cards')

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <SegmentedControl
          value={tab}
          onChange={setTab}
          options={[
            { value: 'projetos', label: 'Projetos' },
            { value: 'ideias', label: 'Ideias' },
          ]}
        />
        <SegmentedControl
          value={view}
          onChange={setView}
          options={[
            { value: 'cards', label: 'Cards' },
            { value: 'status', label: 'Status' },
          ]}
        />
      </div>

      {tab === 'projetos' ? <ProjectsPortfolio view={view} /> : <IdeasPortfolio view={view} />}
    </section>
  )
}
