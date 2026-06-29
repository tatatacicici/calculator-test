class CLTLayupType {
    constructor(name = 'CLT Layup', length = 0, beff = 1000) {
        this.name = name;
        this.length = Number(length);
        this.beff = Number(beff);
        /**
         * @type {CLTLayerType[]}
         */
        this.layers = [];
    }

    // function
    addLayer(layer) {
        this.layers.push(layer);
    }

    getLayers(){
        return this.layers;
    }

    getLayerCount(){
        return this.layers.length;
    }

    getTotalThickness(){
        return this.layers.reduce((total, layer) => total + layer.thickness, 0);
    }

    getReferenceLengthInMM(){
        return this.length * 1000;
    }

    isSymmetric(){
        const layerCount = this.getLayerCount();

        for (let i= 0; i <Math.floor(layerCount/2); i++) {
            const topLayer = this.layers[i];
            const bottomLayer = this.layers[layerCount - 1 - i];
            if(!topLayer.isSameAs(bottomLayer)) return false;
        }
        return true;
    }

    validateForShearAnalogy(){
        const layerCount = this.getLayerCount();

        if (layerCount < 3|| layerCount> 9){
            throw new Error('Shear Analogy hanya bisa menghitung 3 sampai 9 layer');
        }
        if (!this.isSymmetric()){
            throw new Error('Shear Analogy butuh susunan layer yang simetris atas bawah');
        }
        return true;
    }
    validateForGamma(){
        const layerCount= this.getLayerCount();

        if(![3,5].includes(layerCount)){
            throw new Error('Gamma Analogy hanya bisa menghitung 3 atau 5 layer');
        }
        return true;
    }
    static createDefaultLayup(totalLayers, thicknessEachLayer, materialGrade, length, beff){
        const layup = new CLTLayupType('CLT Layup', length, beff);

        for (let i= 1; i <= Number(totalLayers); i++){
            const angle= i % 2 ===1 ?0:90;
            const layer = new CLTLayerType(i, thicknessEachLayer, angle, materialGrade);

            layup.addLayer(layer);
        }

        return layup;
    }
}