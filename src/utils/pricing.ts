import { PipeConfig, InvoicePricing } from '../types';
import { calculatePipeDimensions } from './pipeStandards';

export function calculatePipeWeightAndPrice(config: PipeConfig): InvoicePricing {
  const od = config.diameter; // in mm
  
  // Calculate thickness and exact weight per meter based on official standard tables
  const { thickness: t, weight: standardWeight } = calculatePipeDimensions(config.material, od, config.pressureRating);
  const len = config.length; // in meters
  const qty = config.quantity || 1;

  // Use the standard weight directly
  const weightPerMeter = standardWeight;
  const totalWeight = weightPerMeter * len * qty;

  // Base Material Cost per Kg
  let baseMatCostPerKg = 1.95; // default PE-grade cost USD
  if (config.material === 'steel' || config.material === 'carbon_steel') {
    baseMatCostPerKg = 2.4; // carbon steel cost
  } else if (config.material === 'stainless_steel') {
    baseMatCostPerKg = 6.2; // Premium ss316l
  } else if (config.material === 'pvc') {
    baseMatCostPerKg = 1.65;
  } else if (config.material === 'grp') {
    baseMatCostPerKg = 4.8;
  } else if (config.material === 'other') {
    baseMatCostPerKg = 3.2;
  } else if (config.material === 'pe80') {
    baseMatCostPerKg = 1.85; // slightly lower cost for PE80
  } else if (config.material === 'pe100') {
    baseMatCostPerKg = 2.05; // PE100 premium grade resin cost
  }

  // Base Manufacturing extrusion & surface prep costs per item
  let manufacturingBasePerJoint = 45; // basic forming
  if (config.material === 'steel' || config.material === 'carbon_steel' || config.material === 'stainless_steel' || config.material === 'grp') {
    manufacturingBasePerJoint = 120; // complex forming/welding/heat treatment
  }

  // Coating adjustments
  let coatingCostPerJoint = 0;
  if (config.coating !== 'none' && config.coating) {
    coatingCostPerJoint = (od * len * 0.15); // proportional surface area
  }

  // Calculate pricing components
  const materialCost = totalWeight * baseMatCostPerKg;
  const manufacturingCost = (manufacturingBasePerJoint + coatingCostPerJoint) * qty;
  
  // Shipping freight estimates based on weight & distance (assume B2B flat proxy)
  const shippingEstimate = totalWeight * 0.35; 

  // Standard B2B industry VAT/Tax
  const tax = (materialCost + manufacturingCost) * 0.09;

  const finalTotal = materialCost + manufacturingCost + shippingEstimate + tax;
  const unitPrice = finalTotal / qty;

  return {
    unitPrice: Math.round(unitPrice * 100) / 100,
    weightPerMeter: Math.round(weightPerMeter * 100) / 100,
    totalWeight: Math.round(totalWeight * 100) / 100,
    materialCost: Math.round(materialCost * 100) / 100,
    manufacturingCost: Math.round(manufacturingCost * 100) / 100,
    shippingEstimate: Math.round(shippingEstimate * 100) / 100,
    tax: Math.round(tax * 100) / 100,
    finalTotal: Math.round(finalTotal * 100) / 100,
  };
}
