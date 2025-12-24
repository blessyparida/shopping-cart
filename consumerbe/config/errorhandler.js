const fs = require('fs');
const parseJson = async () => {
    const filePath = './errorcodes.json';
       fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) {
            console.error('Error reading JSON file:', err);
            return;
        }

        // Parse the JSON data
        try {
            const jsonData = JSON.parse(data);
            console.log('Parsed JSON Data:', jsonData);
            // You can now work with the jsonData object
        } catch (parseError) {
            console.error('Error parsing JSON:', parseError);
        }
    })};
    
 


module.exports = parseJson;