const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:5000/api/media/upload';
const VIDEO_DIR = 'c:\\Users\\turbs\\OneDrive\\Desktop\\mxn';

const uploads = [
    { file: '135162-761273567_medium.mp4', section_key: 'hero_cinematic', title: 'Hero Cinematic Tour' },
    { file: '293085_medium.mp4', section_key: 'service_1', title: 'Bodybuilding Promo' },
    { file: 'competition prep.mp4', section_key: 'service_5', title: 'Competition Prep' },
    { file: 'nutritional plans.mp4', section_key: 'service_4', title: 'Nutrition Plans' },
];

async function uploadAll() {
    for (const upload of uploads) {
        const filePath = path.join(VIDEO_DIR, upload.file);
        console.log(`\nUploading: ${upload.file} → ${upload.section_key}`);

        const fileData = fs.readFileSync(filePath);
        const boundary = '----FormBoundary' + Date.now();

        const parts = [];
        // section_key field
        parts.push(`--${boundary}\r\nContent-Disposition: form-data; name="section_key"\r\n\r\n${upload.section_key}`);
        // title field
        parts.push(`--${boundary}\r\nContent-Disposition: form-data; name="title"\r\n\r\n${upload.title}`);
        // video file
        parts.push(`--${boundary}\r\nContent-Disposition: form-data; name="video"; filename="${upload.file}"\r\nContent-Type: video/mp4\r\n\r\n`);

        const headerBuffer = Buffer.from(parts.join('\r\n') + '\r\n', 'utf-8');
        const footerBuffer = Buffer.from(`\r\n--${boundary}--\r\n`, 'utf-8');
        const body = Buffer.concat([headerBuffer, fileData, footerBuffer]);

        try {
            const response = await fetch(BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': `multipart/form-data; boundary=${boundary}`,
                },
                body: body,
            });
            const result = await response.json();
            console.log(`  Status: ${response.status}`);
            console.log(`  Result: ${JSON.stringify(result)}`);
        } catch (err) {
            console.error(`  Error: ${err.message}`);
        }
    }
    console.log('\nAll uploads complete!');
}

uploadAll();
