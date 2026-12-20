const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const html = read('index.html')
  .replace(/<link rel="stylesheet".*?>/, () => '<style>' + read('style.css') + '</style>')
  .replace(/<script src="([^"]+)"[^>]*><\/script>/g, (_, file) =>
    '<script>\n' + read(file).replaceAll('</script', '<\\/script') + '\n</script>');
const licenses = ['three', 'lucide'].map(name => read('vendor/' + name + '-LICENSE.txt')).join('\n');
fs.writeFileSync(path.join(__dirname, '泡了吗.html'), html + '\n<!--\n' + licenses + '\n-->');
