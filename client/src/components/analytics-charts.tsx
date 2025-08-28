import { useEffect, useRef } from "react";

export default function AnalyticsCharts() {
  const taskChartRef = useRef<HTMLCanvasElement>(null);
  const moodChartRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const loadCharts = async () => {
      // Dynamically import Chart.js to avoid SSR issues
      const { Chart, registerables } = await import('chart.js');
      Chart.register(...registerables);

      // Task Completion Chart
      if (taskChartRef.current) {
        const taskCtx = taskChartRef.current.getContext('2d');
        if (taskCtx) {
          new Chart(taskCtx, {
            type: 'line',
            data: {
              labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
              datasets: [{
                label: 'Tasks Completed',
                data: [3, 5, 2, 8, 4, 6, 7],
                borderColor: 'hsl(210 79% 46%)',
                backgroundColor: 'hsla(210 79% 46% / 0.1)',
                fill: true,
                tension: 0.4
              }]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  display: false
                }
              },
              scales: {
                y: {
                  beginAtZero: true,
                  grid: {
                    color: 'hsl(214.3 31.8% 91.4%)'
                  }
                },
                x: {
                  grid: {
                    color: 'hsl(214.3 31.8% 91.4%)'
                  }
                }
              }
            }
          });
        }
      }

      // Mood Chart
      if (moodChartRef.current) {
        const moodCtx = moodChartRef.current.getContext('2d');
        if (moodCtx) {
          new Chart(moodCtx, {
            type: 'bar',
            data: {
              labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
              datasets: [{
                label: 'Daily Mood',
                data: [4, 3, 5, 4, 4, 5, 4],
                backgroundColor: 'hsl(122 39% 49%)',
                borderRadius: 4
              }]
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  display: false
                }
              },
              scales: {
                y: {
                  beginAtZero: true,
                  max: 5,
                  grid: {
                    color: 'hsl(214.3 31.8% 91.4%)'
                  }
                },
                x: {
                  grid: {
                    color: 'hsl(214.3 31.8% 91.4%)'
                  }
                }
              }
            }
          });
        }
      }
    };

    loadCharts();
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" data-testid="analytics-charts">
      <div className="bg-card border border-border rounded-lg p-6" data-testid="task-completion-chart">
        <h3 className="text-lg font-semibold text-foreground mb-4">Task Completion Trend</h3>
        <div className="h-64">
          <canvas ref={taskChartRef} data-testid="canvas-task-chart"></canvas>
        </div>
      </div>
      
      <div className="bg-card border border-border rounded-lg p-6" data-testid="mood-tracking-chart">
        <h3 className="text-lg font-semibold text-foreground mb-4">Weekly Mood Pattern</h3>
        <div className="h-64">
          <canvas ref={moodChartRef} data-testid="canvas-mood-chart"></canvas>
        </div>
      </div>
    </div>
  );
}
