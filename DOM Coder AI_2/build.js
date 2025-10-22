const esbuild = require('esbuild');
const { exec } = require('child_process');
const fs = require('fs');

const distDir = './dist';

// Create dist directory if it doesn't exist
if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir);
}

// Function to copy static files
const copyStaticFiles = () => {
    fs.copyFileSync('./index.html', `${distDir}/index.html`);
    fs.copyFileSync('./manifest.json', `${distDir}/manifest.json`);
    console.log('Static files copied to dist.');
};

// 1. Build Tailwind CSS
exec(`npx tailwindcss -i ./src/index.css -o ${distDir}/styles.css`, (err, stdout, stderr) => {
    if (err) {
        console.error('TailwindCSS build failed:', stderr);
        process.exit(1);
    }
    console.log('TailwindCSS build successful.');

    // 2. Build JavaScript with esbuild after CSS is ready
    esbuild.build({
        entryPoints: ['src/main.js'],
        bundle: true,
        outfile: `${distDir}/bundle.js`,
        jsxFactory: 'React.createElement',
        jsxFragment: 'React.Fragment',
        loader: { '.js': 'jsx' },
        define: {
          'process.env.NODE_ENV': '"production"',
        },
    }).then(() => {
        console.log('esbuild build successful.');
        // 3. Copy static files after JS build
        copyStaticFiles();
        console.log('\nBuild complete. You can now load the "dist" directory in Chrome.');
    }).catch((e) => {
        console.error('esbuild failed:', e);
        process.exit(1)
    });
});
