export class Preloader extends Phaser.Scene {
    constructor() {
        super('Preloader');
    }

    init() {
        this.add.image(512, 384, 'background');
        this.add.rectangle(512, 384, 468, 32).setStrokeStyle(1, 0xffffff);
        const bar = this.add.rectangle(512 - 230, 384, 4, 28, 0xffffff);

        this.load.on('progress', (progress) => {
            bar.width = 4 + (460 * progress);
        });
    }

    preload() {
        this.load.setPath('assets');
        
        this.load.spritesheet('dude', 'dude.png', {
            frameWidth: 32,
            frameHeight: 48
        });
        
        this.load.image('ground', 'ground.png');
        this.load.image('bg', 'BG.png');
        this.load.image('sky', 'BG.png');
        this.load.image('star', 'star.png');
        this.load.image('arrowSign', 'ArrowSign.png');
        this.load.image('tomb', 'tomb.png');
        this.load.image('tree', 'Tree.png');
        this.load.image('enemy', 'wraith.png');
        this.load.image('platform', 'ground.png');
        this.load.image('flower', 'flower.png'); // Add this if you have a flower image
        
        this.load.on('loaderror', (file) => {
            console.log('Error loading:', file.key);
        });
    }

    create() {
        //  When all the assets have loaded, it's often worth creating global objects here that the rest of the game can use.
        //  For example, you can define global animations here, so we can use them in other scenes.

        //  Move to the MainMenu. You could also swap this for a Scene Transition, such as a camera fade.
        this.scene.start('Game');
    }
}
