import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { registerPlugin } from '@capacitor/core';

const DirectoryAccess = registerPlugin('DirectoryAccess');

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo preparar el archivo para guardarlo.'));
    reader.onload = () => {
      const result = String(reader.result || '');
      resolve(result.substring(result.indexOf(',') + 1));
    };
    reader.readAsDataURL(blob);
  });
}

window.AsistenciaExport = {
  async saveBlob(blob, fileName) {
    if (!blob) throw new Error('El archivo está vacío.');
    const base64 = await blobToBase64(blob);
    const saved = await Filesystem.writeFile({
      path: fileName,
      data: base64,
      directory: Directory.Cache,
      recursive: true
    });
    await Share.share({
      title: fileName,
      text: 'Archivo exportado desde Asistencia',
      files: [saved.uri],
      dialogTitle: 'Guardar o compartir archivo'
    });
    return saved.uri;
  },
  async chooseMasterFolder() {
    return await DirectoryAccess.pickFolder();
  },
  async saveMasterWorkbook(blob) {
    if (!blob || !blob.size) throw new Error('El libro Excel está vacío.');
    const base64 = await blobToBase64(blob);
    const saved = await DirectoryAccess.writeWorkbook({ data: base64 });
    return saved.fileUri;
  }

};
