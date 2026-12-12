import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export interface SignatureOverlayProps {
  sigProgressRef: React.MutableRefObject<number>;
}

// Exact Catmull-Rom calligraphic trajectory traced from public/assets/signature.jpg (1024x341)
export const SIGNATURE_MAIN_PATH =
  'M 36.0 195.0 C 40.0 189.5, 50.7 172.5, 60.0 162.0 C 69.3 151.5, 86.0 137.0, 92.0 132.0 C 98.0 127.0, 100.0 126.0, 96.0 132.0 C 92.0 138.0, 76.7 157.7, 68.0 168.0 C 59.3 178.3, 44.0 194.0, 44.0 194.0 C 44.0 194.0, 58.0 178.3, 68.0 168.0 C 78.0 157.7, 96.7 135.7, 104.0 132.0 C 111.3 128.3, 112.3 138.7, 112.0 146.0 C 111.7 153.3, 101.0 175.3, 102.0 176.0 C 103.0 176.7, 112.0 158.0, 118.0 150.0 C 124.0 142.0, 133.7 129.0, 138.0 128.0 C 142.3 127.0, 145.3 136.3, 144.0 144.0 C 142.7 151.7, 129.0 173.3, 130.0 174.0 C 131.0 174.7, 143.7 155.7, 150.0 148.0 C 156.3 140.3, 164.7 128.0, 168.0 128.0 C 171.3 128.0, 172.0 140.0, 170.0 148.0 C 168.0 156.0, 155.7 170.7, 156.0 176.0 C 156.3 181.3, 166.3 182.3, 172.0 180.0 C 177.7 177.7, 182.7 167.7, 190.0 162.0 C 197.3 156.3, 210.0 151.7, 216.0 146.0 C 222.0 140.3, 226.3 131.7, 226.0 128.0 C 225.7 124.3, 218.3 121.3, 214.0 124.0 C 209.7 126.7, 202.7 135.7, 200.0 144.0 C 197.3 152.3, 195.3 168.0, 198.0 174.0 C 200.7 180.0, 209.3 182.0, 216.0 180.0 C 222.7 178.0, 229.7 167.7, 238.0 162.0 C 246.3 156.3, 259.7 151.7, 266.0 146.0 C 272.3 140.3, 276.3 131.7, 276.0 128.0 C 275.7 124.3, 268.3 121.3, 264.0 124.0 C 259.7 126.7, 252.7 135.7, 250.0 144.0 C 247.3 152.3, 245.3 168.0, 248.0 174.0 C 250.7 180.0, 259.0 182.7, 266.0 180.0 C 273.0 177.3, 285.5 166.7, 290.0 158.0 C 294.5 149.3, 290.0 134.0, 293.0 128.0 C 296.0 122.0, 304.5 120.3, 308.0 122.0 C 311.5 123.7, 314.0 130.0, 314.0 138.0 C 314.0 146.0, 306.7 163.0, 308.0 170.0 C 309.3 177.0, 316.0 181.7, 322.0 180.0 C 328.0 178.3, 336.3 168.0, 344.0 160.0 C 351.7 152.0, 360.7 137.7, 368.0 132.0 C 375.3 126.3, 388.0 127.3, 388.0 126.0 C 388.0 124.7, 374.7 123.3, 368.0 124.0 C 361.3 124.7, 351.7 124.7, 348.0 130.0 C 344.3 135.3, 345.7 148.3, 346.0 156.0 C 346.3 163.7, 345.7 172.0, 350.0 176.0 C 354.3 180.0, 364.7 185.7, 372.0 180.0 C 379.3 174.3, 391.0 142.7, 394.0 142.0 C 397.0 141.3, 388.0 170.3, 390.0 176.0 C 392.0 181.7, 401.7 184.7, 406.0 176.0 C 410.3 167.3, 410.7 132.0, 416.0 124.0 C 421.3 116.0, 433.3 124.0, 438.0 128.0 C 442.7 132.0, 445.0 140.0, 444.0 148.0 C 443.0 156.0, 437.3 171.7, 432.0 176.0 C 426.7 180.3, 410.7 178.0, 412.0 174.0 C 413.3 170.0, 432.3 163.0, 440.0 152.0 C 447.7 141.0, 448.3 121.3, 458.0 108.0 C 467.7 94.7, 490.0 77.7, 498.0 72.0 C 506.0 66.3, 508.7 69.7, 506.0 74.0 C 503.3 78.3, 490.3 87.3, 482.0 98.0 C 473.7 108.7, 462.3 124.7, 456.0 138.0 C 449.7 151.3, 442.0 176.7, 444.0 178.0 C 446.0 179.3, 460.0 153.7, 468.0 146.0 C 476.0 138.3, 490.0 127.7, 492.0 132.0 C 494.0 136.3, 479.3 164.0, 480.0 172.0 C 480.7 180.0, 490.0 182.0, 496.0 180.0 C 502.0 178.0, 510.7 168.7, 516.0 160.0 C 521.3 151.3, 527.0 127.0, 528.0 128.0 C 529.0 129.0, 521.0 157.7, 522.0 166.0 C 523.0 174.3, 528.7 180.0, 534.0 178.0 C 539.3 176.0, 548.7 162.3, 554.0 154.0 C 559.3 145.7, 567.7 125.0, 566.0 128.0 C 564.3 131.0, 553.7 156.0, 544.0 172.0 C 534.3 188.0, 520.3 209.7, 508.0 224.0 C 495.7 238.3, 480.7 251.3, 470.0 258.0 C 459.3 264.7, 448.3 266.0, 444.0 264.0 C 439.7 262.0, 437.7 255.7, 444.0 246.0 C 450.3 236.3, 468.3 219.7, 482.0 206.0 C 495.7 192.3, 512.7 173.7, 526.0 164.0 C 539.3 154.3, 551.3 154.0, 562.0 148.0 C 572.7 142.0, 589.0 131.3, 590.0 128.0 C 591.0 124.7, 574.0 123.3, 568.0 128.0 C 562.0 132.7, 556.0 147.7, 554.0 156.0 C 552.0 164.3, 552.0 174.0, 556.0 178.0 C 560.0 182.0, 570.3 186.7, 578.0 180.0 C 585.7 173.3, 599.0 138.7, 602.0 138.0 C 605.0 137.3, 593.3 170.0, 596.0 176.0 C 598.7 182.0, 613.7 181.3, 618.0 174.0 C 622.3 166.7, 618.0 139.0, 622.0 132.0 C 626.0 125.0, 636.7 132.3, 642.0 132.0 C 647.3 131.7, 654.3 123.0, 654.0 130.0 C 653.7 137.0, 637.7 172.7, 640.0 174.0 C 642.3 175.3, 659.3 145.7, 668.0 138.0 C 676.7 130.3, 690.3 121.7, 692.0 128.0 C 693.7 134.3, 675.7 174.3, 678.0 176.0 C 680.3 177.7, 697.0 146.0, 706.0 138.0 C 715.0 130.0, 729.7 121.7, 732.0 128.0 C 734.3 134.3, 719.0 167.3, 720.0 176.0 C 721.0 184.7, 732.3 182.7, 738.0 180.0 C 743.7 177.3, 749.0 168.3, 754.0 160.0 C 759.0 151.7, 766.3 127.7, 768.0 130.0 C 769.7 132.3, 760.0 172.7, 764.0 174.0 C 768.0 175.3, 783.7 145.7, 792.0 138.0 C 800.3 130.3, 812.3 121.7, 814.0 128.0 C 815.7 134.3, 801.0 167.3, 802.0 176.0 C 803.0 184.7, 814.3 183.0, 820.0 180.0 C 825.7 177.0, 828.7 166.7, 836.0 158.0 C 843.3 149.3, 862.7 132.3, 864.0 128.0 C 865.3 123.7, 849.7 127.0, 844.0 132.0 C 838.3 137.0, 832.0 150.3, 830.0 158.0 C 828.0 165.7, 828.0 174.3, 832.0 178.0 C 836.0 181.7, 846.3 186.3, 854.0 180.0 C 861.7 173.7, 875.3 140.7, 878.0 140.0 C 880.7 139.3, 867.7 170.3, 870.0 176.0 C 872.3 181.7, 888.0 181.7, 892.0 174.0 C 896.0 166.3, 888.7 137.7, 894.0 130.0 C 899.3 122.3, 921.0 120.3, 924.0 128.0 C 927.0 135.7, 910.7 167.7, 912.0 176.0 C 913.3 184.3, 925.3 185.0, 932.0 178.0 C 938.7 171.0, 946.3 142.3, 952.0 134.0 C 957.7 125.7, 962.0 127.3, 966.0 128.0 C 970.0 128.7, 976.7 130.3, 976.0 138.0 C 975.3 145.7, 961.7 167.0, 962.0 174.0 C 962.3 181.0, 971.7 183.0, 978.0 180.0 C 984.3 177.0, 996.3 160.0, 1000.0 156.0';

export const SIGNATURE_DOT_PATH = 'M 936.0 114.0 L 948.0 102.0';

export function SignatureSection({ sigProgressRef }: SignatureOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mainPathRef = useRef<SVGPathElement | null>(null);
  const dotPathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const mainPath = mainPathRef.current;
    const dotPath = dotPathRef.current;
    if (!container || !mainPath || !dotPath) return;

    const mainLen = mainPath.getTotalLength();
    const dotLen = dotPath.getTotalLength();

    gsap.set(container, { opacity: 0 });
    gsap.set(mainPath, { strokeDasharray: mainLen, strokeDashoffset: mainLen });
    gsap.set(dotPath, { strokeDasharray: dotLen, strokeDashoffset: dotLen });

    const tl = gsap.timeline({ paused: true });
    tl.to(container, {
      opacity: 1,
      duration: 0.05,
      ease: 'none',
    })
      .to(
        mainPath,
        {
          strokeDashoffset: 0,
          duration: 0.88,
          ease: 'power1.inOut',
        },
        0
      )
      .to(
        dotPath,
        {
          strokeDashoffset: 0,
          duration: 0.12,
          ease: 'power2.out',
        },
        0.88
      );

    let rafId = 0;
    let lastProgress = -1;

    const syncFrame = () => {
      const target = Math.max(0, Math.min(1, sigProgressRef.current));
      if (Math.abs(target - lastProgress) > 0.0005) {
        lastProgress = target;
        tl.progress(target);
      }
      rafId = requestAnimationFrame(syncFrame);
    };

    rafId = requestAnimationFrame(syncFrame);

    return () => {
      cancelAnimationFrame(rafId);
      tl.kill();
    };
  }, [sigProgressRef]);

  return (
    <div className="painting-signature-overlay" aria-hidden="true">
      <div className="painting-signature-slot" ref={containerRef}>
        <svg
          className="painting-signature-svg"
          viewBox="0 0 1024 341"
          role="img"
          aria-label="Signature: meerashyamnair"
        >
          <defs>
            {/* Extract pure transparent alpha from signature.jpg while preserving original ivory pixels */}
            <filter id="sig-extract-alpha" colorInterpolationFilters="sRGB">
              <feColorMatrix type="luminanceToAlpha" result="luma" />
              <feComponentTransfer in="luma" result="alphaBoost">
                <feFuncA type="linear" slope="2.2" intercept="-0.15" />
              </feComponentTransfer>
              <feComposite
                in="SourceGraphic"
                in2="alphaBoost"
                operator="in"
                result="cleanSig"
              />
              <feDropShadow
                in="cleanSig"
                dx="0"
                dy="3"
                stdDeviation="6"
                floodColor="#0a0908"
                floodOpacity="0.88"
              />
            </filter>

            <mask
              id="painting-signature-mask"
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="1024"
              height="341"
            >
              <rect x="0" y="0" width="1024" height="341" fill="black" />
              <path
                ref={mainPathRef}
                d={SIGNATURE_MAIN_PATH}
                fill="none"
                stroke="white"
                strokeWidth="38"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                ref={dotPathRef}
                d={SIGNATURE_DOT_PATH}
                fill="none"
                stroke="white"
                strokeWidth="30"
                strokeLinecap="round"
              />
            </mask>
          </defs>

          <image
            href="/assets/signature.jpg"
            x="0"
            y="0"
            width="1024"
            height="341"
            preserveAspectRatio="xMidYMid meet"
            filter="url(#sig-extract-alpha)"
            mask="url(#painting-signature-mask)"
          />
        </svg>
      </div>
    </div>
  );
}
