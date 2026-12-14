namespace sinekavı
{
    public partial class Form1 : Form
    {
        public Form1()
        {
            InitializeComponent();
        }
        Random rastgele = new Random();
        int skor = 0;
        int kalansure = 30;
        private void Form1_Load(object sender, EventArgs e)
        {
            timer1.Interval = 1000;
            progressBar1.Maximum = 30;
            progressBar1.Value = 30;
            textBox1.Text = skor.ToString();
        }

        private void button1_Click(object sender, EventArgs e)
        {
            skor = 0;
            kalansure = 30;
            progressBar1.Value = 30;
            textBox1.Text = skor.ToString();
            timer1.Start();
        }

        private void timer1_Tick(object sender, EventArgs e)
        {
            kalansure = kalansure - 1;
            progressBar1.Value = kalansure;

            int bosluk = 10; //resim-bar arası boşluk

            int maxX = this.ClientSize.Width - pictureBox1.Width;
            int maxY = progressBar1.Top - pictureBox1.Height - bosluk;

            pictureBox1.Left = rastgele.Next(0, maxX + 1);
            pictureBox1.Top = rastgele.Next(0, maxY + 1);

            if (kalansure <= 0)
            {
                timer1.Stop();
                MessageBox.Show("Oyun Bitti! Skorunuz: " + skor);

            }
        }

        private void pictureBox1_Click(object sender, EventArgs e)
        {
            if (!timer1.Enabled) return; // oyun oynanmıyorsa puan verme
            skor = skor + 1;
            textBox1.Text = skor.ToString();
        }
    }
}
