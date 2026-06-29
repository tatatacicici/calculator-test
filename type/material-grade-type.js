class MaterialGrade {
     constructor(name, e, e90, g, g90) {
         this.name = name;
         this.e = Number(e);
         this.e90 = Number(e90);
         this.g = Number(g);
         this.g90 = Number(g90);
     }


     getElasticModulusByAngle(angle) {
         return Number(angle) === 0 ? this.e : 0;
     }

     getShearModulusByAngle(angle){
         return Number(angle) === 0 ? this.g:this.g90;
     }
     static getDefaultGrades(){
         return [
             new MaterialGrade('MGP10',1100,110,687.5, 62.5),
             new MaterialGrade('MGP12',1100,110,687.5, 62.5),
         ]
     }

     static findByName(name){
         return MaterialGrade
             .getDefaultGrades()
             .find(grade => grade.name === name);
     }

 }
