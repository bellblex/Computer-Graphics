import {CGFinterface, dat} from '../lib/CGF.js';

/**
* MyInterface
* @constructor
*/
export class MyInterface extends CGFinterface {
    constructor() {
        super();
    }

    init(application) {
        // call CGFinterface init
        super.init(application);
        
        // init GUI. For more information on the methods, check:
        // https://github.com/dataarts/dat.gui/blob/master/API.md
        this.gui = new dat.GUI();

        //Checkbox element in GUI
        this.gui.add(this.scene, 'displayAxis').name('Display Axis');

        //MyDiamond
        this.gui.add(this.scene, 'displayDiamond').name('Diamond');

        //MyTriangle
        this.gui.add(this.scene, 'displayTrianglePink').name('Triangle');
        
        //MyParallelogram
        this.gui.add(this.scene, 'displayParallelogram').name('Parallelogram');
        
        //MyTriangleSmall
        this.gui.add(this.scene, 'displayTriangleSmall').name('Triangle Small');

        //MyTriangleBig
        this.gui.add(this.scene, 'displayTriangleBigOrange').name('Triangle Big');
        
        //MyTriangleBig
        this.gui.add(this.scene, 'displayTriangleBigBlue').name('Triangle Big');

        //MyTriangleSmallPurple
        this.gui.add(this.scene, 'displayTriangleSmallPurple').name('Triangle Small Purple');

        //MyTriangleSmallRed
        this.gui.add(this.scene, 'displayTriangleSmallRed').name('Triangle Small Red');

        //cube 
        this.gui.add(this.scene, 'displayCube').name('Cube');

        //MyQuadCube
        this.gui.add(this.scene, 'displayCubeQuad').name('MyCubeQuad');
        
        //Slider element in GUI
        this.gui.add(this.scene, 'scaleFactor', 0.1, 5).name('Scale Factor');

        return true;
    }
}