class CLTLayerPropertiesType {
    constructor({
        layerName,
        thickness,
        angle,
        eiXX,
        gi,
        position = 0,
        distanceFromNeutralAxis = 0,
        localInertia = 0,
        transferInertia = 0,
        gamma = 1,
        effectiveInertia = 0,
        effectiveStiffness = 0,}) {
        this.layerName= layerName;
        this.thickness = Number(thickness);
        this.angle = Number(angle);
        this.eiXX = Number(eiXX);
        this.gi = Number(gi);
        this.position = Number(position);
        this.distanceFromNeutralAxis = Number(distanceFromNeutralAxis);
        this.localInertia = Number(localInertia);
        this.transferInertia = Number(transferInertia);
        this.gamma = Number(gamma);
        this.effectiveInertia = Number(effectiveInertia);
        this.effectiveStiffness = Number(effectiveStiffness);
    }
}