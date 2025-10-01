
import type { MovementDataPoint } from '../types';

export const exportToCSV = (data: MovementDataPoint[]) => {
  if (data.length === 0) {
    alert("エクスポートするデータがありません。");
    return;
  }

  const headers = "time_ms,horizontal_px,vertical_px";

  const rows = data.map(d => 
    `${d.time},${d.x.toFixed(3)},${d.y.toFixed(3)}`
  );

  const csvContent = [headers, ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", "head_movements.csv");
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
