function percentageVariance(actual, expected) {
  return Math.abs(actual - expected) / expected * 100;
}

export function deriveReconciliationPolicy({ containerCount, receivedContainerCount, manifestWeightKg, receivedWeightKg }) {
  const containerVariancePercent = percentageVariance(receivedContainerCount, containerCount);
  const weightVariancePercent = percentageVariance(receivedWeightKg, manifestWeightKg);
  const maximumVariancePercent = Math.max(containerVariancePercent, weightVariancePercent);
  const reconciliationRisk = maximumVariancePercent > 10 ? 'critical' : maximumVariancePercent > 2 ? 'high' : maximumVariancePercent >= 1.6 ? 'watch' : 'controlled';
  return {
    reconciliationRisk,
    containerVariancePercent: Number(containerVariancePercent.toFixed(4)),
    weightVariancePercent: Number(weightVariancePercent.toFixed(4)),
    discrepancyPresent: maximumVariancePercent > 0,
    managerDispositionRequired: reconciliationRisk === 'critical' || reconciliationRisk === 'high',
    targetReviewMinutes: reconciliationRisk === 'critical' ? 30 : reconciliationRisk === 'high' ? 60 : 240
  };
}
