export async function hiddenInput(message='Ready for connection JSON on stdin (input is hidden).'){
 console.log(message);
 if(process.stdin.isTTY){process.stdin.setRawMode(true);process.stdin.resume();}
 let input='';for await(const chunk of process.stdin){input+=chunk.toString();if(/[\r\n]/.test(input))break;}
 if(process.stdin.isTTY)process.stdin.setRawMode(false);
 process.stdin.pause();return JSON.parse(input.trim());
}
