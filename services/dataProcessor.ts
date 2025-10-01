
import type { MovementDataPoint } from '../types';

// Pre-processes the raw movement data to send a concise summary to the AI
export const summarizeDataForAI = (data: MovementDataPoint[]): string | null => {
  if (data.length < 20) { // Require at least a few seconds of data
    return null;
  }

  const startTime = data[0].time;
  const durationSeconds = (data[data.length - 1].time - startTime) / 1000;
  
  let summary = `ビデオに映っている人物の首の動きのデータです。分析時間は約${durationSeconds.toFixed(1)}秒間です。\n`;
  summary += "データは[開始時間(秒), 終了時間(秒), 垂直方向の主な動き, 水平方向の主な動き]の形式で要約されています。\n";
  summary += "垂直方向の動きはプラスが上、マイナスが下を意味します。水平方向の動きはプラスが右、マイナスが左を意味します（本人視点）。\n";
  
  const segments: string[] = [];
  const segmentDuration = 5000; // 5-second segments
  const endTime = data[data.length - 1].time;
  
  // FIX: Refactor loop to correctly iterate over time segments. The previous implementation had a logic error that could cause an infinite loop.
  for (let t = startTime; t < endTime; t += segmentDuration) {
    const segmentData = data.filter(d => d.time >= t && d.time < t + segmentDuration);
    if (segmentData.length < 5) continue;

    const start = (segmentData[0].time - startTime) / 1000;
    const end = (segmentData[segmentData.length - 1].time - startTime) / 1000;

    let verticalDesc = '静止';
    let horizontalDesc = '静止';

    const yPoints = segmentData.map(d => d.y);
    const yMax = Math.max(...yPoints);
    const yMin = Math.min(...yPoints);
    const yRange = yMax - yMin;

    if (yRange > 15) verticalDesc = '大きな動き';
    else if (yRange > 5) verticalDesc = '小さな動き';
    
    // Rudimentary nodding detection
    let yTurns = 0;
    for (let j = 1; j < yPoints.length - 1; j++) {
        if ((yPoints[j] > yPoints[j-1] && yPoints[j] > yPoints[j+1]) || (yPoints[j] < yPoints[j-1] && yPoints[j] < yPoints[j+1])) {
            yTurns++;
        }
    }
    if (yTurns > 4 && yRange > 8) verticalDesc += '（うなずき可能性）';


    const xPoints = segmentData.map(d => d.x);
    const xMax = Math.max(...xPoints);
    const xMin = Math.min(...xPoints);
    const xRange = xMax - xMin;

    if (xRange > 15) horizontalDesc = '大きな動き';
    else if (xRange > 5) horizontalDesc = '小さな動き';

    segments.push(`[${start.toFixed(1)}, ${end.toFixed(1)}, ${verticalDesc}, ${horizontalDesc}]`);
  }
  
  summary += segments.join('\n');
  return summary;
};
