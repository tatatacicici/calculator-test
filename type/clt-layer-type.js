class CLTLayerType {
    constructor(order, thickness, angle, materialGrade) {
        this.order = Number(order);
        this.name = `T${this.order}`;
        this.thickness = Number(thickness);
        this.angle = Number(angle);
        this.materialGrade = materialGrade;
    }

    getEiXX(){
        return this.materialGrade.getElasticModulusByAngle(this.angle);
    }

    getGiXX(){
        return this.materialGrade.getShearModulusByAngle(this.angle);
    }
    isSameAs(otherLayer){
        if(!otherLayer) return false;
        return this.thickness === otherLayer.thickness
            && this.angle === otherLayer.angle
            && this.materialGrade.name === otherLayer.materialGrade.name;
    }
} 