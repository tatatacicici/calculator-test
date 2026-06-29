class PanelPropertiesType {
    constructor({
        method,
        effectiveFlexuralStiffness = 0,
        totalThickness = 0,
        layerCount = 0,
        beff= 0,
        length = 0,
        unit = 'N-mm²/m',
        layers = []})
    {
        this.method = method;
        this.effectiveFlexuralStiffness = Number(effectiveFlexuralStiffness);
        this.totalThickness = Number(totalThickness);
        this.layerCount = Number(layerCount);
        this.beff = Number(beff);
        this.length = Number(length);
        this.unit = unit;
        this.layers = layers;
    }

    getFormattedEffectiveFlexuralStiffness(){
        return this.effectiveFlexuralStiffness.toExponential(2);
    }
}