import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Scatter,
  Tooltip, type TooltipContentProps,
  XAxis,
  YAxis,
} from "recharts";
import type { Metrics } from "@/hooks/useTypingEngine.ts";
import "./TestResult.css";
import type { ReactElement } from "react";

export interface TestResultProps {
  metrics: Metrics[];
  accuracy: number;
  dist: {
    correct: number;
    incorrect: number;
    extra: number;
    missed: number;
  };
  source: string;
}

function CustomTooltip({ active, payload, label }: TooltipContentProps<number, string>): ReactElement {
  const isVisible = active && payload && payload.length;
  return (
    <div className="custom-tooltip" style={{ visibility: isVisible ? "visible" : "hidden" }}>
      { isVisible && (
        <>
          <p className="second">{ label }</p>
          <p><span className="legend-color wpm"></span> wpm: { payload[0].value }</p>
          <p><span className="legend-color raw"></span> raw: { payload[1].value }</p>
          { payload.length > 3 ?
            <p><span className="legend-color errors"></span> errors: { payload[3].value }</p> :
            null
          }
        </>
      )}
    </div>
  );
}

export default function TestResult({ metrics, accuracy, dist, source }: TestResultProps) {
  const data = metrics.map((metric, index) => ({
    ...metric,
    second: index + 1,
    errors: metric.errors > 0 ? metric.errors : undefined,
  }));

  return (
    <div className="test-result">
      <div>
        <dl className="main-metrics">
          <div>
            <dt>accuracy</dt>
            <dd>{ Math.floor(accuracy) }%</dd>
          </div>
          <div>
            <dt>wpm</dt>
            <dd>{ data[data.length - 1].wpm }</dd>
          </div>
        </dl>
        <ResponsiveContainer className="graph-container" width="100%" height={300}>
          <ComposedChart data={data} accessibilityLayer={false}>
            <XAxis dataKey="second" />
            <YAxis yAxisId="left" orientation="left" domain={[0, dataMax => Math.ceil(dataMax / 40) * 40 + 40]} />
            <YAxis yAxisId="right" orientation="right" allowDecimals={false} domain={[0, "dataMax"]} />
            <Tooltip content={ CustomTooltip } />
            <CartesianGrid stroke="color-mix(in srgb, var(--secondary-text), transparent 75%)" yAxisId="left" />

            <Line
              yAxisId="left"
              type="monotone"
              dataKey="wpm"
              dot={{ strokeWidth: 1 }}
              stroke="var(--primary-text)"
              strokeWidth={4}
            />

            <Line
              yAxisId="left"
              type="monotone"
              dataKey="raw"
              stroke="var(--primary-text)"
              strokeDasharray="5 5"
              strokeWidth={2}
            />

            <Scatter
              yAxisId="right"
              dataKey="errors"
              fill="var(--error-text)"
              shape="cross"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <dl className="other-info">
        <div>
          <dt>raw</dt>
          <dd>{ data[data.length - 1].raw }</dd>
        </div>
        <div>
          <dt>characters</dt>
          <dd>{ dist.correct }/{ dist.incorrect }/{ dist.extra }/{ dist.missed }</dd>
        </div>
        <div>
          <dt>time</dt>
          <dd>{ data.length }s</dd>
        </div>
        <div className="source">
          <dt>source</dt>
          <dd>{ source }</dd>
        </div>
      </dl>
    </div>
  )
}