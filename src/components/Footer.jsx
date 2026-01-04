import React from "react";

export default function Footer() {
  return (
    <footer className="bg-[#F8F5F0] text-gray-800 pt-12 pb-8 border-t border-[#E9E0D2]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Kiri: Logo, Deskripsi & Peta Kecil */}
          <div>
            <img
              src="/logo.png"
              alt="Mayuna by Irmayunia"
              className="h-12 mb-4"
            />
            <p className="text-sm leading-relaxed text-gray-600 mb-6">
              Mayuna adalah sebuah ecommerce yang menjual beragam jenis pakaian
              dewasa dan anak-anak bertema muslimah.
            </p>

            {/* Google Maps Kecil - Dibawah Deskripsi */}
            <div className="mt-4 rounded-lg overflow-hidden shadow-md">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d5112.17314611079!2d109.3393817!3d-7.2622854!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e6ff0d15be61327%3A0xac8ebb64571e0d30!2sJl.%20Gn.%20Wangi%2C%20Silereng%2C%20Tlahab%20Kidul%2C%20Kec.%20Karangreja%2C%20Kabupaten%20Purbalingga%2C%20Jawa%20Tengah%2053357!5e1!3m2!1sid!2sid!4v1766030696335!5m2!1sid!2sid"
                width="100%"
                height="200"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="rounded-lg"
              ></iframe>
            </div>
          </div>

        <div>
            {/* Alamat Pusat */}
            <div className="mb-6">
              <h3 className="font-semibold mb-2 text-[#5C4D33]">
                Alamat Pusat
              </h3>
              <p className="text-sm text-gray-600">
                Jln. Gunungwangi Desa Tlahab Kidul Rt 01/01, Kecamatan
                Karangreja, Kabupaten Purbalingga.
              </p>
            </div>

            {/* Ekspedisi */}
            <div className="mb-6">
              <h3 className="font-semibold mb-2 text-[#5C4D33]">Ekspedisi</h3>
              <div className="flex flex-wrap gap-3">
                {[
                  { src: "tiki.png" },
                  { src: "jnt.png" },
                  { src: "pos.png" },
                  { src: "id.png" },
                  { src: "baraka.png" },
                ].map((expedisi) => (
                  <div
                    key={expedisi.name}
                    className="flex flex-col items-center"
                  >
                    <img
                      src={expedisi.src}
                      alt={expedisi.name}
                      className="h-12 w-auto object-contain"
                      loading="lazy"
                    />
                    <span className="text-xs text-gray-600 mt-1">
                      {expedisi.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Info */}
            <div>
              <h3 className="font-semibold mb-4 text-[#5C4D33]">
                Contact Info
              </h3>
              <ul className="space-y-3 text-sm text-gray-600">
                {/* WhatsApp */}
                <li className="flex items-center gap-3">
                  <svg
                    className="w-5 h-5 text-green-500"
                    viewBox="0 0 32 32"
                    fill="currentColor"
                  >
                    <path d="M16 2C8.27 2 2 8.27 2 16c0 2.82.83 5.45 2.26 7.67L2 30l6.47-2.26A13.94 13.94 0 0016 30c7.73 0 14-6.27 14-14S23.73 2 16 2zm0 25.5a11.44 11.44 0 01-5.84-1.6l-.42-.25-3.84 1.34 1.27-3.73-.27-.43A11.46 11.46 0 1116 27.5z" />
                  </svg>
                  <a
                    href="https://wa.me/6285727704673"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#B7A277]"
                  >
                    +6285727704673
                  </a>
                </li>

                {/* Telegram */}
                <li className="flex items-center gap-3">
                  <svg
                    className="w-5 h-5 text-sky-500"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M9.993 15.674l-.397 5.578c.568 0 .814-.244 1.11-.537l2.664-2.543 5.52 4.03c1.012.558 1.73.264 1.997-.94l3.62-16.98.001-.001c.32-1.495-.54-2.08-1.528-1.71L1.24 9.89c-1.46.57-1.44 1.38-.25 1.75l5.89 1.84L19.53 5.48c.59-.39 1.13-.17.69.22" />
                  </svg>
                  <a
                    href="https://t.me/mayunadaily"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#B7A277]"
                  >
                    mayunadaily
                  </a>
                </li>

                {/* Instagram */}
                <li className="flex items-center gap-3">
                  <svg
                    className="w-5 h-5 text-pink-500"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7zm10 2a3 3 0 013 3v10a3 3 0 01-3 3H7a3 3 0 01-3-3V7a3 3 0 013-3h10zm-5 3a5 5 0 100 10 5 5 0 000-10zm0 2a3 3 0 110 6 3 3 0 010-6zm4.75-.75a1.25 1.25 0 11-2.5 0 1.25 1.25 0 012.5 0z" />
                  </svg>
                  <a
                    href="https://www.instagram.com/mayunaofficial?igsh=NXRuam8wMWZ5bTI2"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#B7A277]"
                  >
                    @mayunaofficial
                  </a>
                </li>

                <li className="flex items-center gap-3">
                  <svg
                    className="w-5 h-5 text-pink-500"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7zm10 2a3 3 0 013 3v10a3 3 0 01-3 3H7a3 3 0 01-3-3V7a3 3 0 013-3h10zm-5 3a5 5 0 100 10 5 5 0 000-10zm0 2a3 3 0 110 6 3 3 0 010-6zm4.75-.75a1.25 1.25 0 11-2.5 0 1.25 1.25 0 012.5 0z" />
                  </svg>
                  <a
                    href="https://www.instagram.com/mayunadaily?igsh=MXRmaGp3cTh6aXRyZQ=="
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#B7A277]"
                  >
                    @mayunadaily
                  </a>
                </li>

                {/* Map Link */}
                <li className="flex items-center gap-3">
                  <svg
                    className="w-5 h-5 text-red-500"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 2C8.69 2 6 4.69 6 8c0 4.5 6 12 6 12s6-7.5 6-12c0-3.31-2.69-6-6-6zm0 8.5A2.5 2.5 0 1112 5.5a2.5 2.5 0 010 5z" />
                  </svg>
                  <a
                    href="https://maps.google.com/?q=Jln.+Gunungwangi+Desa+Tlahab+kidul+Rt+01%2F01%2C+Kecamatan+Karangreja%2C+Kabupaten+Purbalingga"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#B7A277]"
                  >
                    Lihat di Google Maps
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <hr className="my-8 border-[#E9E0D2]" />

        <p className="text-sm text-center text-gray-500">
          Copyright © 2025 Mayuna by Irmayunia
        </p>
      </div>
    </footer>
  );
}
