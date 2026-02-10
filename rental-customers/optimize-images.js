const sharp = require('sharp');
const fs = require('fs').promises;
const path = require('path');

const inputDir = './src/assets/images';
const outputDir = './src/assets/images-optimized';

// Target dimensions and quality settings
const config = {
  maxWidth: 1920,
  maxHeight: 1280,
  quality: 80,
  format: 'webp'
};

async function optimizeImages() {
  try {
    // Create output directory if it doesn't exist
    await fs.mkdir(outputDir, { recursive: true });

    // Get all PNG files
    const files = await fs.readdir(inputDir);
    const pngFiles = files.filter(f => f.toLowerCase().endsWith('.png'));

    console.log(`Found ${pngFiles.length} PNG images to optimize\n`);

    let totalOriginalSize = 0;
    let totalOptimizedSize = 0;

    for (const file of pngFiles) {
      const inputPath = path.join(inputDir, file);
      const outputFileName = file.replace(/\.png$/i, '.webp');
      const outputPath = path.join(outputDir, outputFileName);

      try {
        // Get original file size
        const originalStats = await fs.stat(inputPath);
        const originalSizeMB = (originalStats.size / (1024 * 1024)).toFixed(2);
        totalOriginalSize += originalStats.size;

        // Optimize and convert to WebP
        await sharp(inputPath)
          .resize(config.maxWidth, config.maxHeight, {
            fit: 'inside',
            withoutEnlargement: true
          })
          .webp({ quality: config.quality })
          .toFile(outputPath);

        // Get optimized file size
        const optimizedStats = await fs.stat(outputPath);
        const optimizedSizeMB = (optimizedStats.size / (1024 * 1024)).toFixed(2);
        totalOptimizedSize += optimizedStats.size;

        const reduction = ((1 - optimizedStats.size / originalStats.size) * 100).toFixed(1);

        console.log(`✓ ${file}`);
        console.log(`  ${originalSizeMB} MB → ${optimizedSizeMB} MB (${reduction}% reduction)\n`);
      } catch (err) {
        console.error(`✗ Error processing ${file}:`, err.message);
      }
    }

    const totalOriginalMB = (totalOriginalSize / (1024 * 1024)).toFixed(2);
    const totalOptimizedMB = (totalOptimizedSize / (1024 * 1024)).toFixed(2);
    const totalReduction = ((1 - totalOptimizedSize / totalOriginalSize) * 100).toFixed(1);

    console.log('='.repeat(60));
    console.log('SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total original size:   ${totalOriginalMB} MB`);
    console.log(`Total optimized size:  ${totalOptimizedMB} MB`);
    console.log(`Total reduction:       ${totalReduction}%`);
    console.log(`\nOptimized images saved to: ${outputDir}`);
    console.log('\nNext steps:');
    console.log('1. Review the optimized images in the output folder');
    console.log('2. If satisfied, backup originals and replace them');
    console.log('3. Update image references from .png to .webp in your code');
  } catch (err) {
    console.error('Error:', err);
  }
}

optimizeImages();
