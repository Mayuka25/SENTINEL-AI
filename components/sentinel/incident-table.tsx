'use client'

import { AlertOctagon, ShieldCheck, Download } from 'lucide-react'
import { jsPDF } from 'jspdf'

import type { Verification } from '@/lib/sentinel/types'
import { cn } from '@/lib/utils'
import { Panel } from './primitives'
import { useSimulation } from './simulation-provider'

const VERIFICATION_STYLE: Record<Verification, string> = {
  Pending: 'text-muted-foreground border-border bg-muted',
  'Awaiting Approval': 'text-warning border-warning/40 bg-warning/10',
  Verifying: 'text-primary border-primary/30 bg-primary/10',
  Verified: 'text-success border-success/30 bg-success/10',
  Rejected: 'text-muted-foreground border-border bg-muted',
  Unresolved: 'text-danger border-danger/40 bg-danger/10',
}

const HEADERS = [
  'Incident ID',
  'Machine',
  'Fault Type',
  'Severity',
  'Detected',
  'Agent Response',
  'Verification',
]

export function IncidentTable({ limit }: { limit?: number }) {
  const { state } = useSimulation()

  const rows = limit
    ? state.incidents.slice(0, limit)
    : state.incidents

  function downloadReport(incident: (typeof state.incidents)[number]) {
    const pdf = new jsPDF()

    const pageWidth = pdf.internal.pageSize.getWidth()
    const margin = 18
    const contentWidth = pageWidth - margin * 2

    let y = 20

    const addHeading = (text: string) => {
      pdf.setFont('helvetica', 'bold')
      pdf.setFontSize(12)
      pdf.text(text, margin, y)
      y += 9
    }

    const addField = (label: string, value: unknown) => {
      pdf.setFont('helvetica', 'bold')
      pdf.setFontSize(10)
      pdf.text(`${label}:`, margin, y)

      pdf.setFont('helvetica', 'normal')

      const lines = pdf.splitTextToSize(
        String(value ?? 'Not available'),
        contentWidth - 35,
      )

      pdf.text(lines, margin + 35, y)

      y += Math.max(7, lines.length * 5 + 2)

      if (y > 265) {
        pdf.addPage()
        y = 20
      }
    }

    // HEADER

    pdf.setFillColor(7, 21, 33)
    pdf.rect(0, 0, pageWidth, 43, 'F')

    pdf.setTextColor(34, 211, 238)
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(21)
    pdf.text('SENTINEL AI', margin, 20)

    pdf.setTextColor(255, 255, 255)
    pdf.setFontSize(10)
    pdf.text('AUTONOMOUS INDUSTRIAL INTELLIGENCE', margin, 29)

    pdf.setFontSize(9)
    pdf.text('INCIDENT REPORT', margin, 36)

    y = 55

    // INCIDENT INFORMATION

    pdf.setTextColor(20, 35, 50)

    addHeading('INCIDENT DETAILS')

    addField('Incident ID', incident.id)
    addField('Machine ID', incident.machineId)
    addField('Machine Name', incident.machineName)
    addField('Fault Type', incident.faultType)
    addField('Severity', incident.severity)
    addField('Detected At', incident.detectedAt)

    y += 5

    addHeading('AGENT RESPONSE')

    addField('Response', incident.response)
    addField('Verification', incident.verification)

    y += 5

    addHeading('COMPLETE INCIDENT DATA')

    const fullData = JSON.stringify(incident, null, 2)

    pdf.setFont('courier', 'normal')
    pdf.setFontSize(8)

    const dataLines = pdf.splitTextToSize(
      fullData,
      contentWidth,
    )

    dataLines.forEach((line: string) => {
      if (y > 275) {
        pdf.addPage()
        y = 20
      }

      pdf.text(line, margin, y)
      y += 4
    })

    // FOOTER

    const totalPages = pdf.getNumberOfPages()

    for (let page = 1; page <= totalPages; page++) {
      pdf.setPage(page)

      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(8)
      pdf.setTextColor(120, 130, 140)

      pdf.text(
        'SENTINEL AI | Industrial Incident Management',
        margin,
        290,
      )

      pdf.text(
        `Page ${page} of ${totalPages}`,
        pageWidth - margin,
        290,
        { align: 'right' },
      )
    }

    pdf.save(`SENTINEL_${incident.id}_Incident_Report.pdf`)
  }

  return (
    <Panel
      title="Incident Management"
      eyebrow="Event Register"
      icon={AlertOctagon}
      bodyClassName="p-0"
      actions={
        <span className="font-mono text-[10px] text-muted-foreground">
          {state.incidents.length} TOTAL
        </span>
      }
    >
      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
          <ShieldCheck className="size-8 text-success" aria-hidden />

          <p className="text-sm font-medium">
            No incidents recorded
          </p>

          <p className="max-w-sm text-xs text-muted-foreground">
            All systems nominal. Use fault injection to simulate an
            overheating event and watch the agent respond.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                {HEADERS.map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className="px-5 py-3 font-mono text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase"
                  >
                    {h}
                  </th>
                ))}

                <th className="px-5 py-3 font-mono text-[10px] text-muted-foreground">
                  DOWNLOAD
                </th>
              </tr>
            </thead>

            <tbody>
              {rows.map((inc) => (
                <tr
                  key={inc.id}
                  className="border-b border-border/60 transition-colors last:border-0 hover:bg-primary/5"
                >
                  <td className="px-5 py-3 font-mono text-xs text-primary">
                    {inc.id}
                  </td>

                  <td className="px-5 py-3 text-xs">
                    <span className="font-mono text-muted-foreground">
                      {inc.machineId}
                    </span>{' '}
                    {inc.machineName}
                  </td>

                  <td className="px-5 py-3 text-xs">
                    {inc.faultType}
                  </td>

                  <td className="px-5 py-3">
                    <span
                      className={cn(
                        'rounded px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider',
                        inc.severity === 'Critical'
                          ? 'bg-danger/15 text-danger'
                          : 'bg-warning/15 text-warning',
                      )}
                    >
                      {inc.severity.toUpperCase()}
                    </span>
                  </td>

                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground tabular-nums">
                    {inc.detectedAt}
                  </td>

                  <td className="px-5 py-3 text-xs">
                    {inc.response}
                  </td>

                  <td className="px-5 py-3">
                    <span
                      className={cn(
                        'inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] tracking-wider whitespace-nowrap',
                        VERIFICATION_STYLE[inc.verification],
                      )}
                    >
                      {inc.verification}
                    </span>
                  </td>

                  <td className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => downloadReport(inc)}
                      className="inline-flex items-center gap-2 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-300 transition-colors hover:bg-cyan-500/20"
                    >
                      <Download className="size-3.5" />
                      PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  )
}