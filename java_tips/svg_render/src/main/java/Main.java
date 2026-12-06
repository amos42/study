import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import javax.imageio.ImageIO;
import org.apache.batik.transcoder.SVGAbstractTranscoder;
import org.apache.batik.transcoder.TranscoderException;
import org.apache.batik.transcoder.TranscoderInput;
import org.apache.batik.transcoder.TranscoderOutput;
import org.apache.batik.transcoder.image.ImageTranscoder;

public class Main {
    public static final String WARNING_ICON_SVG = """
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="100" height="100">
        <path d="M12 2 L1 21 H23 Z" fill="#FFC107" stroke="#FF8F00" stroke-width="2" stroke-linejoin="round"/>
        <line x1="12" y1="9" x2="12" y2="15" stroke="#333" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="12" cy="18" r="1.5" fill="#333"/>
        </svg>""";

    public static void main(String[] args) throws Exception {
        BufferedImage img = renderSvgToImage(WARNING_ICON_SVG, 100, 100);
        ImageIO.write(img, "PNG", new File("output.png"));        
        System.out.println("PNG 이미지가 저장되었습니다");
    }

    /**
     * SVG 문자열을 BufferedImage로 렌더링한다.
     *
     * @param svgContent   SVG XML 문자열
     * @param targetWidth  목표 너비 (px)
     * @param targetHeight 목표 높이 (px)
     * @return 렌더링된 BufferedImage
     * @throws IOException SVG 파싱 또는 렌더링 실패 시
     */
    public static BufferedImage renderSvgToImage(String svgContent, int targetWidth, int targetHeight) throws IOException {
        try {
            BufferedImage[] holder = new BufferedImage[1];
            ImageTranscoder transcoder = new ImageTranscoder() {
                @Override
                public BufferedImage createImage(int width, int height) {
                    return new BufferedImage(width, height, BufferedImage.TYPE_INT_ARGB);
                }
                @Override
                public void writeImage(BufferedImage img, TranscoderOutput output) {
                    holder[0] = img;
                }
            };

            if (targetWidth > 0) {
                transcoder.addTranscodingHint(SVGAbstractTranscoder.KEY_WIDTH, (float) targetWidth);
            }
            if (targetHeight > 0) {
                transcoder.addTranscodingHint(SVGAbstractTranscoder.KEY_HEIGHT, (float) targetHeight);
            }

            TranscoderInput input = new TranscoderInput(
                    new ByteArrayInputStream(svgContent.getBytes(StandardCharsets.UTF_8)));
            transcoder.transcode(input, null);

            return holder[0];
        } catch (TranscoderException e) {
            throw new IOException("SVG render failed: " + e.getMessage(), e);
        }
    }

}    