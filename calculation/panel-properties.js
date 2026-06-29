/**
 * Class Panel Properties is used to calculate the properties of panel CLT Layup.
 * Panel properties can calculate
 *  - Shear Analogy Method
 *  - Gamma Method
 * 
 * How to use : 
 * calculate(CLTLayup) => PanelProperties
 */

// Base class for panel properties
class PanelProperties {
    calculate(cltLayup) {
        throw new Error('calculate() must be implemented by child class');
    }

    calculateLocalInertia(beff, thickness){
        return beff * Math.pow(thickness, 3) / 12;
    }

    calculateTransferInertia(beff, thickness, distance){
        return beff * thickness * Math.pow(distance, 2);
    }
}

class ShearAnalogyMethod extends PanelProperties {
    calculate(cltLayup) {
        cltLayup.validateForShearAnalogy();

        const layers = cltLayup.getLayers();
        const totalThickness = cltLayup.getTotalThickness();
        const beff = cltLayup.beff;

        const layerResults = [];
        let effectiveFlexuralStiffness = 0;
        layers.forEach((layer, index) => {
            const thickness = layer.thickness;
            const position = totalThickness + thickness / 2 - index * thickness;
            const distance = position;
            const localInertia = this.calculateLocalInertia(beff, thickness);
            const transferInertia = this.calculateTransferInertia(beff, thickness, distance);
            const eiXX = layer.getEiXX();
            const gi = layer.getGiXX();
            const effectiveStiffness = eiXX * (localInertia + transferInertia);

            effectiveFlexuralStiffness += effectiveStiffness;

            layerResults.push(new CLTLayerPropertiesType({
                layerName: layer.name,
                thickness: thickness,
                angle: layer.angle,
                eiXX: eiXX,
                gi: gi,
                position: position,
                distanceFromNeutralAxis: distance,
                localInertia: localInertia,
                transferInertia: transferInertia,
                gamma: 1,
                effectiveInertia: localInertia + transferInertia,
                effectiveStiffness: effectiveStiffness,
                }));
        });
        return new PanelPropertiesType({
            method: 'Shear Analogy',
            effectiveFlexuralStiffness: effectiveFlexuralStiffness,
            totalThickness: totalThickness,
            layerCount: cltLayup.getLayerCount(),
            beff: beff,
            length: cltLayup.length,
            layers: layerResults,
        });
    }
}

class GammaMethod extends PanelProperties {
    calculate(cltLayup) {
        cltLayup.validateForGamma();

        const layers = cltLayup.getLayers();
        const totalThickness = cltLayup.getTotalThickness();
        const neutralAxis = totalThickness / 2;
        const beff = cltLayup.beff;

        const layerResults = [];
        let effectiveFlexuralStiffness = 0;

        layers.forEach((layer, index) => {
            const eiXX = layer.getEiXX();

            if (eiXX === 0) {
                return;
            }

            const thickness = layer.thickness;
            const centerFromBottom = totalThickness - (index * thickness) - (thickness / 2);
            const distance = Math.abs(centerFromBottom - neutralAxis);
            const gamma = 1;
            const localInertia = this.calculateLocalInertia(beff, thickness);
            const transferInertia = this.calculateTransferInertia(beff, thickness, distance);
            const effectiveInertia = localInertia + gamma * transferInertia;
            const effectiveStiffness = eiXX * effectiveInertia;

            effectiveFlexuralStiffness += effectiveStiffness;

            layerResults.push(new CLTLayerPropertiesType({
                layerName: layer.name,
                thickness: thickness,
                angle: layer.angle,
                eiXX: eiXX,
                gi: layer.getGiXX(),
                position: centerFromBottom,
                distanceFromNeutralAxis: distance,
                localInertia: localInertia,
                transferInertia: transferInertia,
                gamma: gamma,
                effectiveInertia: effectiveInertia,
                effectiveStiffness: effectiveStiffness,
            }));
        });

        return new PanelPropertiesType({
            method: 'Gamma',
            effectiveFlexuralStiffness: effectiveFlexuralStiffness,
            totalThickness: totalThickness,
            layerCount: cltLayup.getLayerCount(),
            beff: beff,
            length: cltLayup.length,
            layers: layerResults,
        });
    }
}

