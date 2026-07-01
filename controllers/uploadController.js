const supabase = require('../config/supabase');

const uploadController = {
  uploadImage: async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: req.t('no_image_sent') });
      }

      const file = req.file;
      const fileName = `${Date.now()}_${file.originalname.replace(/\s+/g, '_')}`;

      const { data, error } = await supabase.storage
        .from('answers')
        .upload(`uploads/${fileName}`, file.buffer, {
          contentType: file.mimetype,
          upsert: false
        });

      if (error) {
        console.error('Error de Supabase:', error);
        return res.status(500).json({ error: req.t('upload_error') });
      }

      const { data: publicUrlData } = supabase.storage
        .from('answers')
        .getPublicUrl(`uploads/${fileName}`);

      return res.status(200).json({
        message: req.t('image_uploaded'),
        file_url: publicUrlData.publicUrl
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: req.t('upload_server_error') });
    }
  }
};

module.exports = uploadController;
