namespace At_yarışı
{
    public partial class Form1 : Form
    {
        public Form1()
        {
            InitializeComponent();
        }
        Random rastgale = new Random();
        int bitiscizgisi = 500;


        private void Form1_Load(object sender, EventArgs e)
        {
            progressBar1.Maximum = bitiscizgisi;
            progressBar2.Maximum = bitiscizgisi;
        }

        private void button1_Click(object sender, EventArgs e)
        {
            pictureBox1.Left = 10;
            pictureBox2.Left = 10;
            progressBar1.Value = 0;
            progressBar2.Value = 0;
            timer1.Start();
        }

        private void timer1_Tick(object sender, EventArgs e)
        {
            pictureBox1.Left += rastgale.Next(5, 15);
            pictureBox2.Left += rastgale.Next(5, 15);
            progressBar1.Value = Math.Min(pictureBox1.Left, bitiscizgisi);
            progressBar2.Value= Math.Min(pictureBox2.Left, bitiscizgisi);
            if (pictureBox1.Left >= bitiscizgisi && pictureBox2.Left >= bitiscizgisi)
            {
                timer1.Stop();
                MessageBox.Show("Berabere!");
            }
            else if (pictureBox1.Left >= bitiscizgisi)
            {
                timer1.Stop();
                MessageBox.Show("1.At Kazandı!");
            }
            else if (pictureBox2.Left >= bitiscizgisi)
            {
                timer1.Stop();
                MessageBox.Show("2.At Kazandı!");
            }
        }
    }
}
