const axios = require('axios');
const FormData = require('form-data');

const removeBackground = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a photograph.',
      });
    }

    const apiKey = process.env.REMOVEBG_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: 'Background removal API key is missing.',
      });
    }

    // Prepare photograph for remove.bg
    const form = new FormData();

    form.append('image_file', req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    form.append('size', process.env.REMOVE_BG_SIZE || 'auto');
    form.append('format', 'png');
    form.append('type', 'person');

    // Send photograph to remove.bg
    const response = await axios.post(
      'https://api.remove.bg/v1.0/removebg',
      form,
      {
        headers: {
          ...form.getHeaders(),
          'X-Api-Key': apiKey,
        },
        responseType: 'arraybuffer',
        timeout: 120000,
        maxBodyLength: 25 * 1024 * 1024,
        validateStatus: () => true,
      }
    );

    // Handle remove.bg errors
    if (response.status !== 200) {
      console.error(
        'remove.bg error:',
        response.status
      );

      let message = 'Background removal failed.';

      try {
        const errorData = JSON.parse(
          Buffer.from(response.data).toString('utf8')
        );

        message =
          errorData.errors?.[0]?.title ||
          errorData.error ||
          message;
      } catch (_) {}

      return res.status(
        response.status >= 400 && response.status < 600
          ? response.status
          : 502
      ).json({
        success: false,
        message,
      });
    }

    // Return transparent PNG to Flutter
    res.setHeader('Content-Type', 'image/png');

    res.setHeader('Cache-Control', 'no-store');

    return res.status(200).send(
      Buffer.from(response.data)
    );

  } catch (error) {
    console.error('BG removal error:', error.message);

    return res.status(500).json({
      success: false,
      message: error.code === 'ECONNABORTED'
        ? 'Image processing timed out. Please try again.'
        : 'Unable to process photograph. Please try again.',
    });
  }
};

module.exports = {
  removeBackground,
};